import { Router, type IRouter } from "express";
import { db, usersTable, resourcesTable, coinTransactionsTable, resourceDownloadsTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";

const router: IRouter = Router();

async function getCurrentUser(req: any) {
  const replitUserId = req.headers["x-replit-user-id"] as string | undefined;
  if (!replitUserId) return null;
  return db.query.usersTable.findFirst({ where: eq(usersTable.replitUserId, replitUserId) });
}

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const user = await db.query.usersTable.findFirst({ where: eq(usersTable.id, id) });
    if (!user) { res.status(404).json({ error: "Not found" }); return; }

    res.json({
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      coins: user.coins,
      xp: user.xp,
      level: user.level,
      downloadsRemaining: user.downloadsRemaining,
      totalUploads: user.totalUploads,
      isMentor: user.isMentor,
      createdAt: user.createdAt.toISOString(),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/me/downloads", async (req, res) => {
  try {
    const user = await getCurrentUser(req);
    if (!user) { res.status(401).json({ error: "Not authenticated" }); return; }

    const { resourceId } = req.body;

    const resource = await db.query.resourcesTable.findFirst({ where: eq(resourcesTable.id, resourceId) });
    if (!resource) { res.status(404).json({ error: "Resource not found" }); return; }

    const alreadyDownloaded = await db.query.resourceDownloadsTable.findFirst({
      where: and(eq(resourceDownloadsTable.resourceId, resourceId), eq(resourceDownloadsTable.userId, user.id))
    });

    if (!alreadyDownloaded) {
      if (user.downloadsRemaining <= 0) {
        res.status(402).json({ error: "No downloads remaining. Upload a resource to earn more." });
        return;
      }

      await db.update(usersTable)
        .set({ downloadsRemaining: sql`downloads_remaining - 1` })
        .where(eq(usersTable.id, user.id));

      await db.update(resourcesTable)
        .set({ downloadCount: sql`download_count + 1` })
        .where(eq(resourcesTable.id, resourceId));

      await db.insert(resourceDownloadsTable).values({ resourceId, userId: user.id });
    }

    const updatedUser = await db.query.usersTable.findFirst({ where: eq(usersTable.id, user.id) });

    res.json({
      success: true,
      downloadsRemaining: updatedUser?.downloadsRemaining ?? 0,
      fileUrl: resource.fileUrl || null,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

import { Router, type IRouter } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/me", async (req, res) => {
  try {
    const replitUserId = req.headers["x-replit-user-id"] as string | undefined;
    const replitUserName = req.headers["x-replit-user-name"] as string | undefined;

    if (!replitUserId || !replitUserName) {
      res.status(401).json({ error: "Not authenticated" });
      return;
    }

    let user = await db.query.usersTable.findFirst({
      where: eq(usersTable.replitUserId, replitUserId),
    });

    if (!user) {
      const [newUser] = await db.insert(usersTable).values({
        replitUserId,
        username: replitUserName,
        displayName: replitUserName,
        avatarUrl: `https://replit.com/cdn-cgi/image/width=64,quality=80/https://storage.googleapis.com/replit/profile-images/${replitUserId}.png`,
        coins: 0,
        xp: 0,
        level: 1,
        downloadsRemaining: 5,
        totalUploads: 0,
        isMentor: false,
      }).returning();
      user = newUser;
    }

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

export default router;

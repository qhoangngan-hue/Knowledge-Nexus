import { Router, type IRouter } from "express";
import { db, usersTable, badgesTable, userBadgesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

async function getCurrentUser(req: any) {
  const replitUserId = req.headers["x-replit-user-id"] as string | undefined;
  if (!replitUserId) return null;
  return db.query.usersTable.findFirst({ where: eq(usersTable.replitUserId, replitUserId) });
}

router.get("/all", async (req, res) => {
  try {
    const user = await getCurrentUser(req);
    const allBadges = await db.select().from(badgesTable);
    
    const userBadgesData = user 
      ? await db.select().from(userBadgesTable).where(eq(userBadgesTable.userId, user.id))
      : [];
    
    const earnedIds = new Set(userBadgesData.map(ub => ub.badgeId));

    res.json({
      badges: allBadges.map(b => {
        const earned = userBadgesData.find(ub => ub.badgeId === b.id);
        return {
          id: b.id,
          name: b.name,
          description: b.description,
          icon: b.icon,
          category: b.category,
          isEarned: earnedIds.has(b.id),
          earnedAt: earned?.earnedAt?.toISOString() ?? null,
        };
      })
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/", async (req, res) => {
  try {
    const user = await getCurrentUser(req);
    if (!user) { res.status(401).json({ error: "Not authenticated" }); return; }

    const userBadgesData = await db.select().from(userBadgesTable).where(eq(userBadgesTable.userId, user.id));
    const badgeIds = userBadgesData.map(ub => ub.badgeId);

    if (badgeIds.length === 0) {
      res.json({ badges: [] });
      return;
    }

    const allBadges = await db.select().from(badgesTable);
    const earned = allBadges.filter(b => badgeIds.includes(b.id));

    res.json({
      badges: earned.map(b => {
        const ub = userBadgesData.find(u => u.badgeId === b.id);
        return {
          id: b.id,
          name: b.name,
          description: b.description,
          icon: b.icon,
          category: b.category,
          isEarned: true,
          earnedAt: ub?.earnedAt?.toISOString() ?? null,
        };
      })
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

import { Router, type IRouter } from "express";
import { db, usersTable, resourcesTable } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  try {
    const type = (req.query.type as string) || "uploads";

    const users = await db.select().from(usersTable).limit(20);

    let sorted = users.map(u => ({
      rank: 0,
      userId: u.id,
      displayName: u.displayName,
      avatarUrl: u.avatarUrl,
      score: type === "uploads" ? u.totalUploads : type === "helpful" ? u.xp : u.coins,
      isAnonymous: false,
    }));

    sorted.sort((a, b) => b.score - a.score);
    sorted = sorted.map((entry, i) => ({ ...entry, rank: i + 1 }));

    res.json({ entries: sorted, type });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

import { Router, type IRouter } from "express";
import { db, usersTable, mentorsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  try {
    const mentors = await db.select().from(mentorsTable);
    
    const enriched = await Promise.all(mentors.map(async (m) => {
      const user = await db.query.usersTable.findFirst({ where: eq(usersTable.id, m.userId) });
      return {
        id: m.id,
        userId: m.userId,
        displayName: m.isAnonymous ? "Anonymous Mentor" : (user?.displayName ?? "Unknown"),
        avatarUrl: m.isAnonymous ? null : (user?.avatarUrl ?? null),
        subjects: m.subjects || [],
        levels: m.levels || [],
        bio: m.bio ?? null,
        isAnonymous: m.isAnonymous,
      };
    }));

    res.json({ mentors: enriched });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

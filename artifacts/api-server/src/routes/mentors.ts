import { Router, type IRouter } from "express";
import { db, usersTable, mentorsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

const ADMIN_SECRET = process.env.ADMIN_SECRET || "studyshare-admin-2024";

router.get("/", async (_req, res) => {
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

// Admin-only: add a new mentor profile
router.post("/", async (req, res) => {
  try {
    const secret = req.headers["x-admin-secret"] as string | undefined;
    if (secret !== ADMIN_SECRET) {
      res.status(403).json({ error: "Forbidden — invalid admin secret" });
      return;
    }

    const { displayName, bio, subjects, levels, isAnonymous } = req.body;

    if (!displayName?.trim()) {
      res.status(400).json({ error: "displayName is required" });
      return;
    }

    // Create a placeholder user row for the mentor
    const username = displayName.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "") + "_mentor";
    const existingUser = await db.query.usersTable.findFirst({
      where: eq(usersTable.username, username),
    });

    let userId: number;
    if (existingUser) {
      userId = existingUser.id;
      // Update bio if user already exists
      await db.update(usersTable).set({ bio, displayName }).where(eq(usersTable.id, existingUser.id));
    } else {
      const [newUser] = await db.insert(usersTable).values({
        replitUserId: `mentor_${Date.now()}`,
        username,
        displayName: displayName.trim(),
        avatarUrl: null,
        bio: bio ?? null,
        coins: 0, xp: 0, level: 1, downloadsRemaining: 0,
        totalUploads: 0, isMentor: true,
      }).returning();
      userId = newUser.id;
    }

    const [mentor] = await db.insert(mentorsTable).values({
      userId,
      subjects: subjects || [],
      levels: levels || [],
      bio: bio ?? null,
      isAnonymous: isAnonymous ?? false,
    }).returning();

    res.status(201).json({
      id: mentor.id,
      userId: mentor.userId,
      displayName: displayName.trim(),
      bio: mentor.bio,
      subjects: mentor.subjects,
      levels: mentor.levels,
      isAnonymous: mentor.isAnonymous,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Admin-only: delete a mentor
router.delete("/:id", async (req, res) => {
  try {
    const secret = req.headers["x-admin-secret"] as string | undefined;
    if (secret !== ADMIN_SECRET) {
      res.status(403).json({ error: "Forbidden — invalid admin secret" });
      return;
    }
    await db.delete(mentorsTable).where(eq(mentorsTable.id, Number(req.params.id)));
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

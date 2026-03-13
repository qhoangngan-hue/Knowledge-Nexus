import { Router, type IRouter } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

// Demo login — creates/finds a demo user and sets a session cookie
router.post("/demo", async (req, res) => {
  try {
    const demoName = (req.body?.name || "Student").trim();

    // Use a unique demo ID per name so each persona is a separate user
    const safeUsername = demoName.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "");
    const personalDemoId = `demo-${safeUsername}`;

    let user = await db.query.usersTable.findFirst({
      where: eq(usersTable.replitUserId, personalDemoId),
    });

    if (!user) {
      const [newUser] = await db.insert(usersTable).values({
        replitUserId: personalDemoId,
        username: safeUsername,
        displayName: demoName,
        avatarUrl: null,
        coins: 500,
        xp: 120,
        level: 2,
        downloadsRemaining: 5,
        totalUploads: 0,
        isMentor: false,
      }).returning();
      user = newUser;
    }

    res.cookie("demo_user_id", personalDemoId, { httpOnly: true, sameSite: "lax", maxAge: 7 * 24 * 60 * 60 * 1000 });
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

router.post("/signout", (req, res) => {
  res.clearCookie("demo_user_id");
  res.json({ success: true });
});

router.get("/me", async (req, res) => {
  try {
    const replitUserId = req.headers["x-replit-user-id"] as string | undefined;
    const replitUserName = req.headers["x-replit-user-name"] as string | undefined;

    // Check for demo session cookie as fallback
    const demoUserId = req.cookies?.demo_user_id as string | undefined;
    const effectiveId = replitUserId || demoUserId;
    const effectiveName = replitUserName || "Demo Student";

    if (!effectiveId) {
      res.status(401).json({ error: "Not authenticated" });
      return;
    }

    const replitUserId_resolved = effectiveId;
    const replitUserName_resolved = effectiveName;

    let user = await db.query.usersTable.findFirst({
      where: eq(usersTable.replitUserId, replitUserId_resolved),
    });

    if (!user) {
      const [newUser] = await db.insert(usersTable).values({
        replitUserId: replitUserId_resolved,
        username: replitUserName_resolved.toLowerCase().replace(/\s+/g, "_"),
        displayName: replitUserName_resolved,
        avatarUrl: replitUserId ? `https://replit.com/cdn-cgi/image/width=64,quality=80/https://storage.googleapis.com/replit/profile-images/${replitUserId}.png` : null,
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

import { Router, type IRouter } from "express";
import { db, usersTable, channelsTable, messagesTable, coinTransactionsTable } from "@workspace/db";
import { eq, desc, sql, and, like } from "drizzle-orm";

const router: IRouter = Router();

const ADMIN_SECRET = process.env.ADMIN_SECRET || "studyshare-admin-2024";

async function getCurrentUser(req: any) {
  const replitUserId = req.headers["x-replit-user-id"] as string | undefined;
  const demoUserId = req.cookies?.demo_user_id as string | undefined;
  const effectiveId = replitUserId || demoUserId;
  if (!effectiveId) return null;
  return db.query.usersTable.findFirst({ where: eq(usersTable.replitUserId, effectiveId) });
}

// List public channels (exclude DMs)
router.get("/", async (req, res) => {
  try {
    const channels = await db.select().from(channelsTable)
      .where(sql`subject != 'dm'`)
      .orderBy(channelsTable.name);
    res.json({ channels: channels.map(c => ({
      id: c.id, name: c.name, subject: c.subject,
      description: c.description, messageCount: c.messageCount, memberCount: c.memberCount,
    })) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Create or find a DM channel between student and mentor
router.post("/dm", async (req, res) => {
  try {
    const user = await getCurrentUser(req);
    if (!user) { res.status(401).json({ error: "Not authenticated" }); return; }

    const { mentorUserId, mentorName } = req.body;
    if (!mentorUserId) { res.status(400).json({ error: "mentorUserId required" }); return; }

    // Canonical DM name — lower ID first so it's unique per pair
    const [a, b] = [user.id, mentorUserId].sort((x, y) => x - y);
    const dmName = `dm:${a}:${b}`;

    let channel = await db.query.channelsTable.findFirst({ where: eq(channelsTable.name, dmName) });

    if (!channel) {
      const [created] = await db.insert(channelsTable).values({
        name: dmName,
        subject: "dm",
        description: `Direct message: ${user.displayName} ↔ ${mentorName ?? "Mentor"}`,
        messageCount: 0,
        memberCount: 2,
      }).returning();
      channel = created;
    }

    res.json({ channelId: channel.id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Admin: list all DM channels with latest message
router.get("/dm/inbox", async (req, res) => {
  try {
    const isAdmin = req.headers["x-admin-secret"] === ADMIN_SECRET;
    const user = await getCurrentUser(req);
    if (!isAdmin && !user?.isMentor) { res.status(403).json({ error: "Forbidden" }); return; }

    const dms = await db.select().from(channelsTable)
      .where(eq(channelsTable.subject, "dm"))
      .orderBy(desc(channelsTable.messageCount));

    const enriched = await Promise.all(dms.map(async (c) => {
      const latest = await db.select().from(messagesTable)
        .where(eq(messagesTable.channelId, c.id))
        .orderBy(desc(messagesTable.createdAt))
        .limit(1);
      const latestMsg = latest[0];
      let senderName: string | null = null;
      if (latestMsg) {
        const author = await db.query.usersTable.findFirst({ where: eq(usersTable.id, latestMsg.authorId) });
        senderName = author?.displayName ?? null;
      }
      return {
        id: c.id,
        description: c.description,
        messageCount: c.messageCount,
        latestMessage: latestMsg ? {
          content: latestMsg.content,
          senderName,
          createdAt: latestMsg.createdAt.toISOString(),
        } : null,
      };
    }));

    res.json({ conversations: enriched });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id/messages", async (req, res) => {
  try {
    const channelId = parseInt(req.params.id);
    const page = parseInt(req.query.page as string) || 1;
    const limit = 50;

    const msgs = await db.select().from(messagesTable)
      .where(eq(messagesTable.channelId, channelId))
      .orderBy(desc(messagesTable.createdAt))
      .limit(limit)
      .offset((page - 1) * limit);

    const enriched = await Promise.all(msgs.map(async (m) => {
      const author = await db.query.usersTable.findFirst({ where: eq(usersTable.id, m.authorId) });
      return {
        id: m.id, channelId: m.channelId, content: m.content,
        authorId: m.authorId,
        authorName: author?.displayName ?? "Unknown",
        authorAvatar: author?.avatarUrl ?? null,
        isMentor: author?.isMentor ?? false,
        createdAt: m.createdAt.toISOString(),
      };
    }));

    res.json({ messages: enriched.reverse(), total: enriched.length, page });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:id/messages", async (req, res) => {
  try {
    const user = await getCurrentUser(req);
    if (!user) { res.status(401).json({ error: "Not authenticated" }); return; }

    const channelId = parseInt(req.params.id);
    const { content } = req.body;
    if (!content?.trim()) { res.status(400).json({ error: "Content required" }); return; }

    const [msg] = await db.insert(messagesTable)
      .values({ channelId, authorId: user.id, content: content.trim() })
      .returning();

    await db.update(channelsTable)
      .set({ messageCount: sql`message_count + 1` })
      .where(eq(channelsTable.id, channelId));

    await db.update(usersTable)
      .set({ xp: sql`xp + 5`, coins: sql`coins + 10` })
      .where(eq(usersTable.id, user.id));

    res.status(201).json({
      id: msg.id, channelId: msg.channelId, content: msg.content,
      authorId: user.id, authorName: user.displayName,
      authorAvatar: user.avatarUrl, isMentor: user.isMentor,
      createdAt: msg.createdAt.toISOString(),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

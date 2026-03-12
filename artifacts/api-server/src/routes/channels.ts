import { Router, type IRouter } from "express";
import { db, usersTable, channelsTable, messagesTable, coinTransactionsTable } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";

const router: IRouter = Router();

async function getCurrentUser(req: any) {
  const replitUserId = req.headers["x-replit-user-id"] as string | undefined;
  if (!replitUserId) return null;
  return db.query.usersTable.findFirst({ where: eq(usersTable.replitUserId, replitUserId) });
}

router.get("/", async (req, res) => {
  try {
    const channels = await db.select().from(channelsTable).orderBy(channelsTable.name);
    res.json({ channels: channels.map(c => ({
      id: c.id,
      name: c.name,
      subject: c.subject,
      description: c.description,
      messageCount: c.messageCount,
      memberCount: c.memberCount,
    })) });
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
        id: m.id,
        channelId: m.channelId,
        content: m.content,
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

    const [msg] = await db.insert(messagesTable)
      .values({ channelId, authorId: user.id, content })
      .returning();

    await db.update(channelsTable)
      .set({ messageCount: sql`message_count + 1` })
      .where(eq(channelsTable.id, channelId));

    // Award XP for helping in forums
    await db.update(usersTable)
      .set({ xp: sql`xp + 5`, coins: sql`coins + 10` })
      .where(eq(usersTable.id, user.id));

    res.status(201).json({
      id: msg.id,
      channelId: msg.channelId,
      content: msg.content,
      authorId: user.id,
      authorName: user.displayName,
      authorAvatar: user.avatarUrl,
      isMentor: user.isMentor,
      createdAt: msg.createdAt.toISOString(),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

import { Router, type IRouter } from "express";
import { db, usersTable, calendarEventsTable } from "@workspace/db";
import { eq, gte, desc } from "drizzle-orm";

const router: IRouter = Router();

async function getCurrentUser(req: any) {
  const replitUserId = req.headers["x-replit-user-id"] as string | undefined;
  if (!replitUserId) return null;
  return db.query.usersTable.findFirst({ where: eq(usersTable.replitUserId, replitUserId) });
}

function formatEvent(e: any) {
  return {
    id: e.id,
    title: e.title,
    description: e.description ?? null,
    subject: e.subject ?? null,
    eventDate: e.eventDate.toISOString(),
    type: e.type,
    notifyDaysBefore: e.notifyDaysBefore || [7, 3, 1],
  };
}

router.get("/events", async (req, res) => {
  try {
    const user = await getCurrentUser(req);
    
    // Show global events (userId null) + user's personal events
    const globalEvents = await db.select().from(calendarEventsTable)
      .where(gte(calendarEventsTable.eventDate, new Date()))
      .orderBy(calendarEventsTable.eventDate);

    const filtered = user 
      ? globalEvents.filter(e => !e.userId || e.userId === user.id)
      : globalEvents.filter(e => !e.userId);

    res.json({ events: filtered.map(formatEvent) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/events", async (req, res) => {
  try {
    const user = await getCurrentUser(req);
    if (!user) { res.status(401).json({ error: "Not authenticated" }); return; }

    const { title, description, subject, eventDate, type, notifyDaysBefore } = req.body;

    const [event] = await db.insert(calendarEventsTable).values({
      userId: user.id,
      title,
      description: description ?? null,
      subject: subject ?? null,
      eventDate: new Date(eventDate),
      type,
      notifyDaysBefore: notifyDaysBefore || [7, 3, 1],
    }).returning();

    res.status(201).json(formatEvent(event));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

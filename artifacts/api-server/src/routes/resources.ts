import { Router, type IRouter } from "express";
import { db, usersTable, resourcesTable, resourceRatingsTable, resourceFavoritesTable, resourceDownloadsTable, coinTransactionsTable } from "@workspace/db";
import { eq, and, desc, like, sql, ilike } from "drizzle-orm";

const router: IRouter = Router();

const ADMIN_SECRET = process.env.ADMIN_SECRET || "studyshare-admin-2024";

async function getCurrentUser(req: any) {
  const replitUserId = req.headers["x-replit-user-id"] as string | undefined;
  const demoUserId = req.cookies?.demo_user_id as string | undefined;
  const effectiveId = replitUserId || demoUserId;
  if (!effectiveId) return null;
  return db.query.usersTable.findFirst({ where: eq(usersTable.replitUserId, effectiveId) });
}

function isAdmin(req: any) {
  return req.headers["x-admin-secret"] === ADMIN_SECRET;
}

function formatResource(r: any, uploaderId?: number | null, uploaderName?: string | null, isFavorited = false) {
  return {
    id: r.id,
    title: r.title,
    description: r.description,
    subject: r.subject,
    level: r.level,
    type: r.type,
    fileUrl: r.fileUrl,
    externalUrl: r.externalUrl,
    status: r.status,
    averageRating: r.averageRating || 0,
    ratingCount: r.ratingCount || 0,
    downloadCount: r.downloadCount || 0,
    isFavorited,
    isAnonymous: r.isAnonymous,
    uploaderName: r.isAnonymous ? null : uploaderName,
    uploaderId: r.isAnonymous ? null : uploaderId,
    createdAt: r.createdAt.toISOString(),
  };
}

router.get("/", async (req, res) => {
  try {
    const user = await getCurrentUser(req);
    const { subject, level, type, search, page = "1", limit = "20" } = req.query as Record<string, string>;
    
    let query = db.select().from(resourcesTable).where(eq(resourcesTable.status, "approved"));
    const conditions = [eq(resourcesTable.status, "approved")];
    
    if (subject) conditions.push(eq(resourcesTable.subject, subject));
    if (level) conditions.push(eq(resourcesTable.level, level));
    if (type) conditions.push(eq(resourcesTable.type, type));
    if (search) conditions.push(ilike(resourcesTable.title, `%${search}%`));

    const allResources = await db.select().from(resourcesTable)
      .where(and(...conditions))
      .orderBy(desc(resourcesTable.createdAt));

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const total = allResources.length;
    const paginated = allResources.slice((pageNum - 1) * limitNum, pageNum * limitNum);

    const enriched = await Promise.all(paginated.map(async (r) => {
      let uploaderName = null;
      if (r.uploaderId && !r.isAnonymous) {
        const uploader = await db.query.usersTable.findFirst({ where: eq(usersTable.id, r.uploaderId) });
        uploaderName = uploader?.displayName ?? null;
      }
      let isFavorited = false;
      if (user) {
        const fav = await db.query.resourceFavoritesTable.findFirst({
          where: and(eq(resourceFavoritesTable.resourceId, r.id), eq(resourceFavoritesTable.userId, user.id))
        });
        isFavorited = !!fav;
      }
      return formatResource(r, r.uploaderId, uploaderName, isFavorited);
    }));

    res.json({ resources: enriched, total, page: pageNum, totalPages: Math.ceil(total / limitNum) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const user = await getCurrentUser(req);
    if (!user) { res.status(401).json({ error: "Not authenticated" }); return; }

    const { title, description, subject, level, type, fileUrl, externalUrl, isAnonymous } = req.body;

    const [resource] = await db.insert(resourcesTable).values({
      title, description, subject, level, type,
      fileUrl: fileUrl || null,
      externalUrl: externalUrl || null,
      isAnonymous: isAnonymous || false,
      uploaderId: user.id,
      status: "pending",
    }).returning();

    res.status(201).json(formatResource(resource, user.id, user.displayName, false));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/pending", async (req, res) => {
  try {
    const user = await getCurrentUser(req);
    if (!user?.isMentor && !isAdmin(req)) { res.status(403).json({ error: "Mentor or admin access required" }); return; }

    const pending = await db.select().from(resourcesTable)
      .where(eq(resourcesTable.status, "pending"))
      .orderBy(desc(resourcesTable.createdAt));

    const enriched = await Promise.all(pending.map(async (r) => {
      let uploaderName = null;
      if (r.uploaderId) {
        const uploader = await db.query.usersTable.findFirst({ where: eq(usersTable.id, r.uploaderId) });
        uploaderName = uploader?.displayName ?? null;
      }
      return formatResource(r, r.uploaderId, uploaderName, false);
    }));

    res.json({ resources: enriched, total: enriched.length, page: 1, totalPages: 1 });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/favorites", async (req, res) => {
  try {
    const user = await getCurrentUser(req);
    if (!user) { res.status(401).json({ error: "Not authenticated" }); return; }

    const favs = await db.select().from(resourceFavoritesTable)
      .where(eq(resourceFavoritesTable.userId, user.id))
      .orderBy(desc(resourceFavoritesTable.createdAt));

    const resources = await Promise.all(favs.map(async (fav) => {
      const r = await db.query.resourcesTable.findFirst({ where: eq(resourcesTable.id, fav.resourceId) });
      if (!r) return null;
      let uploaderName = null;
      if (r.uploaderId && !r.isAnonymous) {
        const uploader = await db.query.usersTable.findFirst({ where: eq(usersTable.id, r.uploaderId) });
        uploaderName = uploader?.displayName ?? null;
      }
      return formatResource(r, r.uploaderId, uploaderName, true);
    }));

    const filtered = resources.filter(Boolean);
    res.json({ resources: filtered, total: filtered.length, page: 1, totalPages: 1 });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const user = await getCurrentUser(req);
    const id = parseInt(req.params.id);
    const r = await db.query.resourcesTable.findFirst({ where: eq(resourcesTable.id, id) });
    if (!r) { res.status(404).json({ error: "Not found" }); return; }

    let uploaderName = null;
    if (r.uploaderId && !r.isAnonymous) {
      const uploader = await db.query.usersTable.findFirst({ where: eq(usersTable.id, r.uploaderId) });
      uploaderName = uploader?.displayName ?? null;
    }
    let isFavorited = false;
    if (user) {
      const fav = await db.query.resourceFavoritesTable.findFirst({
        where: and(eq(resourceFavoritesTable.resourceId, r.id), eq(resourceFavoritesTable.userId, user.id))
      });
      isFavorited = !!fav;
    }

    res.json(formatResource(r, r.uploaderId, uploaderName, isFavorited));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:id/rate", async (req, res) => {
  try {
    const user = await getCurrentUser(req);
    if (!user) { res.status(401).json({ error: "Not authenticated" }); return; }

    const id = parseInt(req.params.id);
    const { rating } = req.body;

    const existing = await db.query.resourceRatingsTable.findFirst({
      where: and(eq(resourceRatingsTable.resourceId, id), eq(resourceRatingsTable.userId, user.id))
    });

    if (existing) {
      await db.update(resourceRatingsTable)
        .set({ rating })
        .where(eq(resourceRatingsTable.id, existing.id));
    } else {
      await db.insert(resourceRatingsTable).values({ resourceId: id, userId: user.id, rating });
    }

    const ratings = await db.select().from(resourceRatingsTable).where(eq(resourceRatingsTable.resourceId, id));
    const avg = ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;

    const [updated] = await db.update(resourcesTable)
      .set({ averageRating: avg, ratingCount: ratings.length })
      .where(eq(resourcesTable.id, id))
      .returning();

    res.json(formatResource(updated, updated.uploaderId, null, false));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:id/favorite", async (req, res) => {
  try {
    const user = await getCurrentUser(req);
    if (!user) { res.status(401).json({ error: "Not authenticated" }); return; }

    const id = parseInt(req.params.id);
    const existing = await db.query.resourceFavoritesTable.findFirst({
      where: and(eq(resourceFavoritesTable.resourceId, id), eq(resourceFavoritesTable.userId, user.id))
    });

    if (existing) {
      await db.delete(resourceFavoritesTable).where(eq(resourceFavoritesTable.id, existing.id));
      res.json({ isFavorited: false });
    } else {
      await db.insert(resourceFavoritesTable).values({ resourceId: id, userId: user.id });
      res.json({ isFavorited: true });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:id/approve", async (req, res) => {
  try {
    const user = await getCurrentUser(req);
    if (!user?.isMentor && !isAdmin(req)) { res.status(403).json({ error: "Mentor or admin access required" }); return; }

    const id = parseInt(req.params.id);
    const [updated] = await db.update(resourcesTable)
      .set({ status: "approved" })
      .where(eq(resourcesTable.id, id))
      .returning();

    if (!updated) { res.status(404).json({ error: "Not found" }); return; }

    // Award coins to uploader
    if (updated.uploaderId) {
      await db.update(usersTable)
        .set({
          coins: sql`coins + 100`,
          xp: sql`xp + 50`,
          totalUploads: sql`total_uploads + 1`,
        })
        .where(eq(usersTable.id, updated.uploaderId));

      await db.insert(coinTransactionsTable).values({
        userId: updated.uploaderId,
        type: "earned",
        amount: 100,
        reason: `Resource approved: ${updated.title}`,
      });
    }

    res.json(formatResource(updated, updated.uploaderId, null, false));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

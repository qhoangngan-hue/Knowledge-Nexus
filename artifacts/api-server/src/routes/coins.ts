import { Router, type IRouter } from "express";
import { db, usersTable, coinTransactionsTable } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";

const router: IRouter = Router();

const REWARDS = [
  { id: "joma-voucher", name: "Joma Voucher", cost: 30000 },
  { id: "merch-tshirt", name: "BVIS T-Shirt", cost: 10000 },
  { id: "profile-gold", name: "Gold Profile Frame", cost: 5000 },
  { id: "profile-diamond", name: "Diamond Profile Frame", cost: 15000 },
  { id: "study-room-desk", name: "Premium Desk (Study Room)", cost: 2000 },
  { id: "pet-mascot", name: "Study Buddy Pet Mascot", cost: 3000 },
];

async function getCurrentUser(req: any) {
  const replitUserId = req.headers["x-replit-user-id"] as string | undefined;
  if (!replitUserId) return null;
  return db.query.usersTable.findFirst({ where: eq(usersTable.replitUserId, replitUserId) });
}

router.get("/balance", async (req, res) => {
  try {
    const user = await getCurrentUser(req);
    if (!user) { res.status(401).json({ error: "Not authenticated" }); return; }

    const nextLevelXp = user.level * 500;
    res.json({
      coins: user.coins,
      xp: user.xp,
      level: user.level,
      nextLevelXp,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/transactions", async (req, res) => {
  try {
    const user = await getCurrentUser(req);
    if (!user) { res.status(401).json({ error: "Not authenticated" }); return; }

    const transactions = await db.select()
      .from(coinTransactionsTable)
      .where(eq(coinTransactionsTable.userId, user.id))
      .orderBy(desc(coinTransactionsTable.createdAt))
      .limit(50);

    res.json({
      transactions: transactions.map(t => ({
        id: t.id,
        type: t.type,
        amount: t.amount,
        reason: t.reason,
        createdAt: t.createdAt.toISOString(),
      }))
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/redeem", async (req, res) => {
  try {
    const user = await getCurrentUser(req);
    if (!user) { res.status(401).json({ error: "Not authenticated" }); return; }

    const { rewardId } = req.body;
    const reward = REWARDS.find(r => r.id === rewardId);
    if (!reward) { res.status(404).json({ error: "Reward not found" }); return; }

    if (user.coins < reward.cost) {
      res.status(400).json({ error: `Not enough coins. Need ${reward.cost}, have ${user.coins}` });
      return;
    }

    await db.update(usersTable)
      .set({ coins: sql`coins - ${reward.cost}` })
      .where(eq(usersTable.id, user.id));

    await db.insert(coinTransactionsTable).values({
      userId: user.id,
      type: "spent",
      amount: reward.cost,
      reason: `Redeemed: ${reward.name}`,
    });

    const updatedUser = await db.query.usersTable.findFirst({ where: eq(usersTable.id, user.id) });

    res.json({
      success: true,
      message: `Successfully redeemed ${reward.name}! Check your email for details.`,
      coinsRemaining: updatedUser?.coins ?? 0,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

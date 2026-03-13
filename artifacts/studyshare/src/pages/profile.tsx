import { useGetMe, useGetCoinBalance, useListUserBadges, useListTransactions, useRedeemCoins, getGetCoinBalanceQueryKey, getListTransactionsQueryKey } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Coins, Settings, ArrowUpRight, ArrowDownRight, UploadCloud, DownloadCloud, Gift, CheckCircle, Loader2, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

const REWARDS = [
  { id: "study-room-desk",    name: "Premium Desk",         cost: 200,   emoji: "🪑", desc: "Unlock a premium desk in the virtual study room" },
  { id: "pet-mascot",         name: "Study Buddy Pet",      cost: 300,   emoji: "🐾", desc: "A cute pet mascot follows you around the app" },
  { id: "profile-gold",       name: "Gold Profile Frame",   cost: 500,   emoji: "🥇", desc: "Shiny gold frame around your avatar" },
  { id: "profile-diamond",    name: "Diamond Frame",        cost: 1500,  emoji: "💎", desc: "Exclusive diamond-tier profile frame" },
  { id: "merch-tshirt",       name: "BVIS T-Shirt",         cost: 10000, emoji: "👕", desc: "Official StudyShare branded t-shirt" },
  { id: "joma-voucher",       name: "Joma Voucher",         cost: 30000, emoji: "🎟️", desc: "A voucher redeemable at Joma Bakery" },
];

export default function Profile() {
  const queryClient = useQueryClient();
  const { data: user } = useGetMe();
  const { data: balance, refetch: refetchBalance } = useGetCoinBalance();
  const { data: badgesData } = useListUserBadges();
  const { data: txData } = useListTransactions();

  const [redeemOpen, setRedeemOpen] = useState(false);
  const [selectedReward, setSelectedReward] = useState<typeof REWARDS[0] | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { mutate: redeem, isPending } = useRedeemCoins({
    mutation: {
      onSuccess: (data) => {
        queryClient.invalidateQueries({ queryKey: getGetCoinBalanceQueryKey() });
        queryClient.invalidateQueries({ queryKey: getListTransactionsQueryKey() });
        setConfirmOpen(false);
        setSelectedReward(null);
        setSuccessMsg(data.message);
        setErrorMsg(null);
      },
      onError: (err: any) => {
        setErrorMsg(err?.payload?.error || "Redemption failed. Please try again.");
        setConfirmOpen(false);
      },
    },
  });

  const handleConfirmRedeem = () => {
    if (!selectedReward) return;
    redeem({ data: { rewardId: selectedReward.id } });
  };

  const xpProgress = balance ? Math.min((balance.xp / balance.nextLevelXp) * 100, 100) : 0;
  const coins = balance?.coins ?? 0;

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">

      {/* Profile Header */}
      <Card className="relative overflow-hidden rounded-[2rem] border-0 shadow-xl shadow-primary/5">
        <div className="h-48 bg-gradient-to-r from-primary via-secondary to-accent" />
        <div className="px-8 pb-8">
          <div className="flex flex-col md:flex-row items-center md:items-end justify-between gap-6 -mt-16 relative z-10">
            <div className="flex flex-col md:flex-row items-center md:items-end gap-6">
              <Avatar className="w-32 h-32 border-4 border-card shadow-2xl">
                <AvatarImage src={user?.avatarUrl || ""} />
                <AvatarFallback className="bg-muted text-4xl font-display font-bold text-muted-foreground">
                  {user?.displayName?.charAt(0) || "S"}
                </AvatarFallback>
              </Avatar>
              <div className="text-center md:text-left mb-2">
                <h1 className="text-3xl font-display font-extrabold text-foreground">{user?.displayName}</h1>
                <p className="text-muted-foreground font-medium">
                  @{user?.username} · Joined {user?.createdAt ? format(new Date(user.createdAt), "MMM yyyy") : "Recently"}
                </p>
              </div>
            </div>
            <Button variant="outline" className="rounded-xl border-2 font-bold mb-2">
              <Settings className="w-4 h-4 mr-2" /> Edit Profile
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

        {/* Left column */}
        <div className="space-y-6">
          <Card className="p-6 rounded-[2rem] bg-card border-border/50 shadow-lg">
            <h3 className="font-display font-bold text-xl mb-4">Level & XP</h3>
            <div className="flex justify-between items-baseline mb-2">
              <span className="text-4xl font-display font-black text-primary">Lv {balance?.level ?? 1}</span>
              <span className="text-sm font-bold text-muted-foreground">{balance?.xp ?? 0} / {balance?.nextLevelXp ?? 500} XP</span>
            </div>
            <Progress value={xpProgress} className="h-3 bg-muted" />
          </Card>

          {/* Coin balance + Redeem */}
          <Card className="p-6 rounded-[2rem] bg-gradient-to-br from-accent/10 to-accent/5 border border-accent/20 shadow-lg">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-accent text-accent-foreground rounded-2xl shadow-md">
                <Coins className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-xl">Coin Balance</h3>
            </div>
            <div className="text-5xl font-display font-black text-accent mb-2">{coins}</div>
            <p className="text-sm text-muted-foreground mb-5">coins available to spend</p>

            {successMsg && (
              <div className="flex items-start gap-2 bg-green-50 border border-green-200 text-green-700 rounded-xl px-3 py-2.5 mb-4 text-sm">
                <CheckCircle className="w-4 h-4 mt-0.5 shrink-0" /> {successMsg}
              </div>
            )}
            {errorMsg && (
              <div className="flex items-start gap-2 bg-destructive/10 border border-destructive/20 text-destructive rounded-xl px-3 py-2.5 mb-4 text-sm">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /> {errorMsg}
              </div>
            )}

            <Button
              onClick={() => { setSuccessMsg(null); setErrorMsg(null); setRedeemOpen(true); }}
              className="w-full h-12 rounded-xl bg-accent text-accent-foreground hover:bg-accent/90 font-bold shadow-lg shadow-accent/20"
            >
              <Gift className="w-4 h-4 mr-2" /> Redeem Rewards
            </Button>
          </Card>

          <Card className="p-6 rounded-[2rem] bg-card border-border/50 shadow-lg">
            <h3 className="font-display font-bold text-xl mb-4">Activity</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-muted/50 rounded-2xl">
                <div className="flex items-center gap-2 text-sm"><UploadCloud className="w-4 h-4 text-primary" /> Total Uploads</div>
                <span className="font-bold">{user?.totalUploads ?? 0}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted/50 rounded-2xl">
                <div className="flex items-center gap-2 text-sm"><DownloadCloud className="w-4 h-4 text-secondary" /> Free Downloads</div>
                <span className="font-bold">{user?.downloadsRemaining ?? 0}</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right column */}
        <div className="md:col-span-2 space-y-8">
          <Card className="p-6 rounded-[2rem] bg-card border-border/50 shadow-lg">
            <h3 className="font-display font-bold text-xl mb-6">Badges & Achievements</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {badgesData?.badges.map((badge) => (
                <div key={badge.id} className={`p-4 rounded-2xl text-center border-2 transition-all ${badge.isEarned ? "border-primary/20 bg-primary/5 shadow-sm" : "border-dashed border-border opacity-40 grayscale"}`}>
                  <img
                    src={`${import.meta.env.BASE_URL}images/badge-gold.png`}
                    alt={badge.name}
                    className="w-14 h-14 mx-auto mb-2 drop-shadow-md"
                  />
                  <p className="font-bold text-xs text-foreground leading-tight">{badge.name}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6 rounded-[2rem] bg-card border-border/50 shadow-lg">
            <h3 className="font-display font-bold text-xl mb-6">Recent Transactions</h3>
            <div className="space-y-3">
              {txData?.transactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between p-4 rounded-2xl hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.type === "earned" ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"}`}>
                      {tx.type === "earned" ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownRight className="w-5 h-5" />}
                    </div>
                    <div>
                      <p className="font-bold text-foreground">{tx.reason}</p>
                      <p className="text-xs text-muted-foreground">{format(new Date(tx.createdAt), "MMM d, h:mm a")}</p>
                    </div>
                  </div>
                  <span className={`font-black text-lg ${tx.type === "earned" ? "text-green-500" : "text-red-500"}`}>
                    {tx.type === "earned" ? "+" : "-"}{tx.amount}
                  </span>
                </div>
              ))}
              {!txData?.transactions.length && (
                <div className="text-center p-8 text-muted-foreground bg-muted/30 rounded-2xl border border-dashed">
                  No coin transactions yet.
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Redeem Rewards Dialog */}
      <Dialog open={redeemOpen} onOpenChange={setRedeemOpen}>
        <DialogContent className="sm:max-w-lg rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <Gift className="w-5 h-5 text-accent" /> Redeem Rewards
            </DialogTitle>
            <DialogDescription>
              You have <span className="font-black text-accent">{coins} coins</span>. Choose a reward to redeem.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-3 max-h-[60vh] overflow-y-auto pr-1 py-2">
            {REWARDS.map((r) => {
              const canAfford = coins >= r.cost;
              return (
                <button
                  key={r.id}
                  disabled={!canAfford}
                  onClick={() => { setSelectedReward(r); setConfirmOpen(true); setRedeemOpen(false); }}
                  className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 text-left transition-all ${
                    canAfford
                      ? "border-border hover:border-accent hover:bg-accent/5 cursor-pointer"
                      : "border-dashed border-border/50 opacity-40 cursor-not-allowed"
                  }`}
                >
                  <span className="text-3xl">{r.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-foreground">{r.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{r.desc}</p>
                  </div>
                  <div className={`shrink-0 flex items-center gap-1 font-black text-sm px-3 py-1.5 rounded-xl ${canAfford ? "bg-accent/15 text-accent" : "bg-muted text-muted-foreground"}`}>
                    <Coins className="w-3.5 h-3.5" /> {r.cost.toLocaleString()}
                  </div>
                </button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirm Redeem Dialog */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-sm rounded-3xl text-center">
          <div className="text-5xl mb-2">{selectedReward?.emoji}</div>
          <DialogTitle className="text-xl font-bold">{selectedReward?.name}</DialogTitle>
          <DialogDescription className="mt-1">
            This will cost <span className="font-black text-accent">{selectedReward?.cost.toLocaleString()} coins</span>.
            You'll have <span className="font-bold">{((coins) - (selectedReward?.cost ?? 0)).toLocaleString()} coins</span> left.
          </DialogDescription>
          <div className="flex gap-3 mt-4">
            <Button variant="outline" className="flex-1 rounded-xl" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              className="flex-1 rounded-xl bg-accent text-accent-foreground hover:bg-accent/90 font-bold"
              disabled={isPending}
              onClick={handleConfirmRedeem}
            >
              {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

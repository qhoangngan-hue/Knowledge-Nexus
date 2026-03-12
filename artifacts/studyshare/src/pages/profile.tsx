import { useGetMe, useGetCoinBalance, useListUserBadges, useListTransactions } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Coins, Settings, ArrowUpRight, ArrowDownRight, UploadCloud, DownloadCloud } from "lucide-react";
import { format } from "date-fns";

export default function Profile() {
  const { data: user } = useGetMe();
  const { data: balance } = useGetCoinBalance();
  const { data: badgesData } = useListUserBadges();
  const { data: txData } = useListTransactions();

  const xpProgress = balance ? (balance.xp / balance.nextLevelXp) * 100 : 0;

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      
      {/* Profile Header Card */}
      <Card className="relative overflow-hidden rounded-[2rem] border-0 shadow-xl shadow-primary/5">
        <div className="h-48 bg-gradient-to-r from-primary via-secondary to-accent"></div>
        <div className="px-8 pb-8">
          <div className="flex flex-col md:flex-row items-center md:items-end justify-between gap-6 -mt-16 relative z-10">
            <div className="flex flex-col md:flex-row items-center md:items-end gap-6">
              <Avatar className="w-32 h-32 border-4 border-card shadow-2xl">
                <AvatarImage src={user?.avatarUrl || ''} />
                <AvatarFallback className="bg-muted text-4xl font-display font-bold text-muted-foreground">
                  {user?.displayName?.charAt(0) || 'S'}
                </AvatarFallback>
              </Avatar>
              <div className="text-center md:text-left mb-2">
                <h1 className="text-3xl font-display font-extrabold text-foreground">{user?.displayName}</h1>
                <p className="text-muted-foreground font-medium">@{user?.username} • Joined {user?.createdAt ? format(new Date(user.createdAt), 'MMM yyyy') : 'Recently'}</p>
              </div>
            </div>
            <Button variant="outline" className="rounded-xl border-2 font-bold mb-2">
              <Settings className="w-4 h-4 mr-2" /> Edit Profile
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left Column: Stats & Balance */}
        <div className="space-y-8">
          <Card className="p-6 rounded-[2rem] bg-card border-border/50 shadow-lg shadow-black/5">
            <h3 className="font-display font-bold text-xl mb-6">Level & XP</h3>
            <div className="flex justify-between items-baseline mb-2">
              <span className="text-4xl font-display font-black text-primary">Lv {balance?.level}</span>
              <span className="text-sm font-bold text-muted-foreground">{balance?.xp} / {balance?.nextLevelXp} XP</span>
            </div>
            <Progress value={xpProgress} className="h-3 bg-muted" />
          </Card>

          <Card className="p-6 rounded-[2rem] bg-gradient-to-br from-accent/10 to-accent/5 border border-accent/20 shadow-lg">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-accent text-accent-foreground rounded-2xl shadow-md"><Coins className="w-6 h-6" /></div>
              <h3 className="font-display font-bold text-xl">Coin Balance</h3>
            </div>
            <div className="text-5xl font-display font-black text-accent mb-6">{balance?.coins}</div>
            <Button className="w-full h-12 rounded-xl bg-accent text-accent-foreground hover:bg-accent/90 font-bold shadow-lg shadow-accent/20">
              Redeem Rewards
            </Button>
          </Card>

          <Card className="p-6 rounded-[2rem] bg-card border-border/50 shadow-lg shadow-black/5">
            <h3 className="font-display font-bold text-xl mb-6">Activity</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-muted/50 rounded-2xl">
                <div className="flex items-center gap-3"><UploadCloud className="w-5 h-5 text-primary" /> Total Uploads</div>
                <span className="font-bold text-lg">{user?.totalUploads}</span>
              </div>
              <div className="flex justify-between items-center p-4 bg-muted/50 rounded-2xl">
                <div className="flex items-center gap-3"><DownloadCloud className="w-5 h-5 text-secondary" /> Free Downloads</div>
                <span className="font-bold text-lg">{user?.downloadsRemaining}</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Badges & History */}
        <div className="md:col-span-2 space-y-8">
          
          <Card className="p-6 rounded-[2rem] bg-card border-border/50 shadow-lg shadow-black/5">
            <h3 className="font-display font-bold text-xl mb-6">Badges & Achievements</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {badgesData?.badges.map((badge) => (
                <div key={badge.id} className={`p-4 rounded-2xl text-center border-2 transition-all ${badge.isEarned ? 'border-primary/20 bg-primary/5 shadow-sm' : 'border-dashed border-border opacity-50 grayscale'}`}>
                  <img src={`${import.meta.env.BASE_URL}images/badge-gold.png`} alt={badge.name} className="w-16 h-16 mx-auto mb-3 drop-shadow-md" />
                  <h4 className="font-bold text-sm text-foreground leading-tight mb-1">{badge.name}</h4>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6 rounded-[2rem] bg-card border-border/50 shadow-lg shadow-black/5">
            <h3 className="font-display font-bold text-xl mb-6">Recent Transactions</h3>
            <div className="space-y-3">
              {txData?.transactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between p-4 rounded-2xl hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.type === 'earned' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                      {tx.type === 'earned' ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownRight className="w-5 h-5" />}
                    </div>
                    <div>
                      <p className="font-bold text-foreground">{tx.reason}</p>
                      <p className="text-xs text-muted-foreground">{format(new Date(tx.createdAt), 'MMM d, h:mm a')}</p>
                    </div>
                  </div>
                  <span className={`font-black text-lg ${tx.type === 'earned' ? 'text-green-500' : 'text-red-500'}`}>
                    {tx.type === 'earned' ? '+' : '-'}{tx.amount}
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
    </div>
  );
}

import { useGetLeaderboard, GetLeaderboardType } from "@workspace/api-client-react";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Trophy, Medal, Award, Flame } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion } from "framer-motion";

export default function Leaderboard() {
  const [type, setType] = useState<GetLeaderboardType>("uploads");
  const { data, isLoading } = useGetLeaderboard({ type });

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Trophy className="w-6 h-6 text-yellow-500" />;
      case 2: return <Medal className="w-6 h-6 text-slate-400" />;
      case 3: return <Medal className="w-6 h-6 text-amber-700" />;
      default: return <span className="text-lg font-bold text-muted-foreground w-6 text-center">{rank}</span>;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="text-center mb-10">
        <div className="w-20 h-20 mx-auto bg-gradient-to-br from-accent to-orange-500 rounded-3xl flex items-center justify-center shadow-xl shadow-accent/20 mb-6 rotate-3">
          <Flame className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-4xl md:text-5xl font-display font-extrabold text-foreground mb-4">Top Scholars</h1>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">Climb the ranks by helping others. Anonymous users are included.</p>
      </div>

      <Tabs defaultValue="uploads" onValueChange={(v) => setType(v as GetLeaderboardType)} className="w-full flex flex-col items-center">
        <TabsList className="bg-muted/50 p-1 rounded-2xl h-auto mb-8 border border-border">
          <TabsTrigger value="uploads" className="rounded-xl px-6 py-3 data-[state=active]:bg-card data-[state=active]:shadow-sm">Most Uploads</TabsTrigger>
          <TabsTrigger value="helpful" className="rounded-xl px-6 py-3 data-[state=active]:bg-card data-[state=active]:shadow-sm">Most Helpful</TabsTrigger>
          <TabsTrigger value="rated" className="rounded-xl px-6 py-3 data-[state=active]:bg-card data-[state=active]:shadow-sm">Top Rated</TabsTrigger>
        </TabsList>
      </Tabs>

      <Card className="rounded-[2rem] border border-border/50 shadow-xl shadow-black/5 bg-card/50 backdrop-blur-sm overflow-hidden">
        <div className="divide-y divide-border/50">
          {data?.entries.map((entry, i) => (
            <motion.div 
              key={entry.userId} 
              initial={{ opacity: 0, x: -20 }} 
              animate={{ opacity: 1, x: 0 }} 
              transition={{ delay: i * 0.05 }}
              className={`flex items-center gap-4 p-4 md:p-6 hover:bg-muted/30 transition-colors ${i < 3 ? 'bg-primary/5' : ''}`}
            >
              <div className="w-12 flex justify-center shrink-0">
                {getRankIcon(entry.rank)}
              </div>
              <Avatar className={`w-12 h-12 border-2 ${i === 0 ? 'border-yellow-500' : 'border-border'}`}>
                <AvatarImage src={entry.avatarUrl || ''} />
                <AvatarFallback className="bg-secondary/10 text-secondary font-bold text-lg">
                  {entry.isAnonymous ? '?' : entry.displayName.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h3 className="font-bold text-lg text-foreground">{entry.isAnonymous ? 'Anonymous Scholar' : entry.displayName}</h3>
              </div>
              <div className="text-right">
                <span className="font-display font-black text-2xl text-primary">{entry.score}</span>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{type === 'rated' ? 'Avg Rating' : 'Points'}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </Card>
    </div>
  );
}

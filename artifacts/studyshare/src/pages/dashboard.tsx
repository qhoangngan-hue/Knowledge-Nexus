import { useGetMe, useGetCoinBalance, useListResources, useListCalendarEvents } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, Trophy, UploadCloud, Clock, DownloadCloud, CalendarDays } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { ResourceCard } from "@/components/resource-card";

export default function Dashboard() {
  const { data: user } = useGetMe();
  const { data: balance } = useGetCoinBalance();
  const { data: resourcesData } = useListResources({ limit: 3 });
  const { data: calendarData } = useListCalendarEvents();

  const xpProgress = balance ? (balance.xp / balance.nextLevelXp) * 100 : 0;
  const upcomingExams = calendarData?.events.filter(e => e.type === 'exam' || e.type === 'mock').slice(0, 2);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Hero Header */}
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary to-secondary p-8 md:p-12 shadow-xl shadow-primary/20">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
        <div className="relative z-10 md:w-2/3">
          <h1 className="text-3xl md:text-5xl font-display font-extrabold text-white mb-4 leading-tight">
            Welcome back, {user?.displayName}! 👋
          </h1>
          <p className="text-white/80 text-lg md:text-xl mb-8 max-w-lg">
            Ready to ace your subjects? Share your notes, earn rewards, and discover top-tier study materials.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link href="/upload">
              <Button size="lg" className="bg-white text-primary hover:bg-white/90 rounded-xl font-bold shadow-lg">
                <UploadCloud className="mr-2 w-5 h-5" /> Upload Notes
              </Button>
            </Link>
            <Link href="/resources">
              <Button size="lg" variant="outline" className="text-white border-white/30 hover:bg-white/10 rounded-xl font-bold backdrop-blur-sm">
                Browse Library <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
        <div className="hidden md:block absolute right-8 bottom-0 w-64 h-64">
           <img src={`${import.meta.env.BASE_URL}images/mascot.png`} alt="Study Owl" className="w-full h-full object-contain drop-shadow-2xl" />
        </div>
      </section>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 rounded-3xl border-border/50 shadow-lg shadow-black/5 bg-card relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-10"><Trophy className="w-16 h-16" /></div>
          <h3 className="text-muted-foreground font-semibold mb-2">Current Level</h3>
          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-4xl font-display font-black text-foreground">Lv {balance?.level}</span>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm font-medium">
              <span className="text-primary">{balance?.xp} XP</span>
              <span className="text-muted-foreground">{balance?.nextLevelXp} XP</span>
            </div>
            <Progress value={xpProgress} className="h-2 bg-primary/10" />
          </div>
        </Card>

        <Card className="p-6 rounded-3xl border-border/50 shadow-lg shadow-black/5 bg-card relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-10 text-accent"><Trophy className="w-16 h-16" /></div>
          <h3 className="text-muted-foreground font-semibold mb-2">Available Balance</h3>
          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-4xl font-display font-black text-accent">{balance?.coins}</span>
            <span className="text-lg font-bold text-accent/80">Coins</span>
          </div>
          <Link href="/profile">
            <Button variant="link" className="w-full rounded-xl text-accent border-accent/30 hover:bg-accent/10">
              Redeem Rewards
            </Button>
          </Link>
        </Card>

        <Card className="p-6 rounded-3xl border-border/50 shadow-lg shadow-black/5 bg-card">
          <h3 className="text-muted-foreground font-semibold mb-2">Downloads Remaining</h3>
          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-4xl font-display font-black text-secondary">{user?.downloadsRemaining}</span>
            <span className="text-lg font-bold text-secondary/80">Files</span>
          </div>
          <div className="bg-secondary/10 p-3 rounded-xl flex items-start gap-3">
             <DownloadCloud className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
             <p className="text-sm text-secondary-foreground/80 font-medium">Upload more resources to earn extra downloads!</p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Resources */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-display font-bold text-foreground">Trending Resources</h2>
            <Link href="/resources" className="text-primary font-bold hover:underline">View All</Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {resourcesData?.resources.map((resource, i) => (
              <motion.div key={resource.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                <ResourceCard resource={resource} />
              </motion.div>
            ))}
            {!resourcesData?.resources.length && (
              <div className="col-span-2 p-8 text-center text-muted-foreground bg-muted/50 rounded-3xl border-2 border-dashed border-border">
                No resources uploaded yet. Be the first!
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="space-y-4">
          <h2 className="text-2xl font-display font-bold text-foreground">Upcoming</h2>
          <Card className="p-6 rounded-3xl border-border/50 shadow-lg shadow-black/5">
            {upcomingExams && upcomingExams.length > 0 ? (
              <div className="space-y-6">
                {upcomingExams.map(event => (
                  <div key={event.id} className="flex gap-4">
                    <div className="w-12 h-12 rounded-xl bg-red-100 text-red-600 flex flex-col items-center justify-center shrink-0 font-bold">
                      <span className="text-sm uppercase leading-none">{format(new Date(event.eventDate), 'MMM')}</span>
                      <span className="text-lg leading-none">{format(new Date(event.eventDate), 'dd')}</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-foreground">{event.title}</h4>
                      <p className="text-sm text-muted-foreground">{event.subject}</p>
                      <div className="flex items-center gap-1 text-xs font-medium text-red-500 mt-1">
                        <Clock className="w-3 h-3" />
                        In {Math.ceil((new Date(event.eventDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24))} days
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-muted-foreground">
                <CalendarDays className="w-12 h-12 mx-auto mb-3 text-muted" />
                <p>No upcoming exams. Relax!</p>
              </div>
            )}
            <Button variant="outline" className="w-full mt-6 rounded-xl border-dashed">Open Calendar</Button>
          </Card>
        </div>
      </div>
    </div>
  );
}

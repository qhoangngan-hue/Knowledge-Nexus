import { Link, useLocation } from "wouter";
import { useGetMe, useGetCoinBalance } from "@workspace/api-client-react";
import {
  BookOpen, Home, UploadCloud, MessageSquare,
  Trophy, Users, CalendarDays, User, LogOut,
  Coins, Sparkles, Menu, X, Zap, Star, ShieldCheck
} from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

const navItems = [
  { name: "Dashboard", href: "/", icon: Home },
  { name: "Library", href: "/resources", icon: BookOpen },
  { name: "Channels", href: "/channels", icon: MessageSquare },
  { name: "Leaderboard", href: "/leaderboard", icon: Trophy },
  { name: "Mentors", href: "/mentors", icon: Users },
  { name: "Calendar", href: "/calendar", icon: CalendarDays },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { data: user } = useGetMe();
  const { data: balance } = useGetCoinBalance();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const xpProgress = balance ? Math.min((balance.xp / balance.nextLevelXp) * 100, 100) : 0;

  const handleSignOut = async () => {
    await fetch("/api/auth/signout", { method: "POST", credentials: "include" });
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-72 flex-col fixed inset-y-0 left-0 bg-card border-r border-border/50 shadow-xl shadow-black/5 z-50">
        {/* Logo */}
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/20">
            <Sparkles className="text-white w-5 h-5" />
          </div>
          <span className="font-display font-bold text-2xl bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
            StudyShare
          </span>
        </div>

        {/* User Card with XP */}
        <div className="px-4 pb-4 space-y-3">
          <div className="bg-gradient-to-br from-primary/10 to-secondary/5 border border-primary/15 rounded-2xl p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-base shrink-0">
                {user?.displayName?.charAt(0) || "U"}
              </div>
              <div className="min-w-0">
                <p className="font-bold text-foreground truncate">{user?.displayName || "Student"}</p>
                <p className="text-xs text-muted-foreground">Level {balance?.level ?? 1} Scholar</p>
              </div>
            </div>

            {/* XP Bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs font-semibold">
                <span className="flex items-center gap-1 text-primary"><Zap className="w-3 h-3" /> XP Progress</span>
                <span className="text-muted-foreground">{balance?.xp ?? 0} / {balance?.nextLevelXp ?? 500}</span>
              </div>
              <Progress value={xpProgress} className="h-2 bg-primary/10" />
            </div>

            {/* Coins */}
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-primary/10">
              <span className="flex items-center gap-1.5 text-sm font-bold text-accent">
                <Coins className="w-4 h-4" /> {balance?.coins ?? 0} Coins
              </span>
              <span className="text-xs font-medium text-muted-foreground">
                {user?.downloadsRemaining ?? 0} downloads left
              </span>
            </div>
          </div>

          {/* Publish Button */}
          <Link href="/upload">
            <Button className="w-full rounded-xl h-10 font-bold bg-gradient-to-r from-primary to-secondary hover:opacity-90 shadow-md shadow-primary/20 text-white">
              <UploadCloud className="w-4 h-4 mr-2" /> Publish Notes
            </Button>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto py-2">
          {navItems.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            return (
              <Link key={item.name} href={item.href} className="block">
                <div className={`
                  flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200
                  ${isActive
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"}
                `}>
                  <item.icon className={`w-5 h-5 ${isActive ? "text-primary-foreground" : ""}`} />
                  {item.name}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="p-4 border-t border-border/50 space-y-1">
          <Link href="/profile" className="block">
            <div className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${location === "/profile" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>
              <User className="w-5 h-5" />
              Profile & Rewards
            </div>
          </Link>
          <Link href="/admin" className="block">
            <div className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all text-xs ${location === "/admin" ? "bg-primary text-primary-foreground" : "text-muted-foreground/60 hover:bg-muted hover:text-muted-foreground"}`}>
              <ShieldCheck className="w-4 h-4" />
              Admin Panel
            </div>
          </Link>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-destructive/80 hover:bg-destructive/10 hover:text-destructive transition-all"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-card/90 backdrop-blur-xl border-b border-border/50 flex items-center justify-between px-4 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
            <Sparkles className="text-white w-4 h-4" />
          </div>
          <span className="font-display font-bold text-xl text-foreground">StudyShare</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 text-xs font-bold text-primary bg-primary/10 px-2.5 py-1.5 rounded-lg">
            <Zap className="w-3.5 h-3.5" /> {balance?.xp ?? 0} XP
          </div>
          <div className="flex items-center gap-1 text-xs font-bold text-accent bg-accent/10 px-2.5 py-1.5 rounded-lg">
            <Coins className="w-3.5 h-3.5" /> {balance?.coins ?? 0}
          </div>
          <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 text-foreground">
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
            />
            <motion.div
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="md:hidden fixed top-0 right-0 bottom-0 w-4/5 max-w-sm bg-card shadow-2xl z-[70] flex flex-col"
            >
              <div className="p-4 flex items-center justify-between border-b border-border/50">
                <div>
                  <p className="font-bold">{user?.displayName}</p>
                  <p className="text-xs text-muted-foreground">Level {balance?.level} · {balance?.coins} Coins · {balance?.xp} XP</p>
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-muted-foreground hover:text-foreground bg-muted rounded-full">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Mobile XP bar */}
              <div className="px-4 py-3 border-b border-border/50">
                <div className="flex justify-between text-xs mb-1.5 font-semibold">
                  <span className="text-primary flex items-center gap-1"><Zap className="w-3 h-3" />XP to Level {(balance?.level ?? 1) + 1}</span>
                  <span className="text-muted-foreground">{balance?.xp}/{balance?.nextLevelXp}</span>
                </div>
                <Progress value={xpProgress} className="h-2" />
              </div>

              <Link href="/upload" onClick={() => setIsMobileMenuOpen(false)} className="mx-4 mt-4 block">
                <Button className="w-full rounded-xl font-bold bg-gradient-to-r from-primary to-secondary text-white">
                  <UploadCloud className="w-4 h-4 mr-2" /> Publish Notes — Earn Coins
                </Button>
              </Link>

              <nav className="flex-1 px-4 py-3 space-y-1.5 overflow-y-auto">
                {navItems.map((item) => (
                  <Link key={item.name} href={item.href} onClick={() => setIsMobileMenuOpen(false)} className="block">
                    <div className="flex items-center gap-4 px-4 py-3.5 rounded-xl font-medium bg-muted/50 text-foreground">
                      <item.icon className="w-5 h-5 text-primary" />
                      {item.name}
                    </div>
                  </Link>
                ))}
                <Link href="/profile" onClick={() => setIsMobileMenuOpen(false)} className="block">
                  <div className="flex items-center gap-4 px-4 py-3.5 rounded-xl font-medium bg-primary/10 text-primary">
                    <User className="w-5 h-5" />
                    Profile & Rewards
                  </div>
                </Link>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 md:ml-72 flex flex-col min-h-screen pt-16 md:pt-0">
        <div className="flex-1 w-full max-w-6xl mx-auto p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}

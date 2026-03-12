import { Link, useLocation } from "wouter";
import { useGetMe, useGetCoinBalance } from "@workspace/api-client-react";
import { 
  BookOpen, Home, UploadCloud, MessageSquare, 
  Trophy, Users, CalendarDays, User, LogOut,
  Coins, Sparkles, Menu, X
} from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";

const navItems = [
  { name: "Dashboard", href: "/", icon: Home },
  { name: "Library", href: "/resources", icon: BookOpen },
  { name: "Upload", href: "/upload", icon: UploadCloud },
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

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-72 flex-col fixed inset-y-0 left-0 bg-card border-r border-border/50 shadow-xl shadow-black/5 z-50">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/20">
            <Sparkles className="text-white w-5 h-5" />
          </div>
          <span className="font-display font-bold text-2xl bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
            StudyShare
          </span>
        </div>

        <div className="px-6 pb-4">
          <div className="bg-primary/5 border border-primary/10 rounded-2xl p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-lg">
              {user?.displayName.charAt(0) || "U"}
            </div>
            <div>
              <p className="font-semibold text-foreground">{user?.displayName || "Student"}</p>
              <div className="flex items-center gap-1.5 text-sm font-medium text-accent mt-0.5">
                <Coins className="w-4 h-4" />
                {balance?.coins || 0} Coins
              </div>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto py-4">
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
                  <item.icon className={`w-5 h-5 ${isActive ? "text-primary-foreground" : "text-muted-foreground"}`} />
                  {item.name}
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border/50 space-y-2">
          <Link href="/profile" className="block">
             <div className="flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-all">
                <User className="w-5 h-5" />
                Profile & Rewards
             </div>
          </Link>
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-destructive/80 hover:bg-destructive/10 hover:text-destructive transition-all">
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-card/80 backdrop-blur-xl border-b border-border/50 flex items-center justify-between px-4 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
            <Sparkles className="text-white w-4 h-4" />
          </div>
          <span className="font-display font-bold text-xl text-foreground">StudyShare</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-sm font-bold text-accent bg-accent/10 px-2 py-1 rounded-lg">
             <Coins className="w-4 h-4" />
             {balance?.coins || 0}
          </div>
          <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 -mr-2 text-foreground">
            <Menu className="w-6 h-6" />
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
              className="md:hidden fixed top-0 right-0 bottom-0 w-3/4 max-w-sm bg-card shadow-2xl z-[70] flex flex-col"
            >
              <div className="p-4 flex justify-end">
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-muted-foreground hover:text-foreground bg-muted rounded-full">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 px-4 py-2 space-y-2 overflow-y-auto">
                {navItems.map((item) => (
                  <Link key={item.name} href={item.href} onClick={() => setIsMobileMenuOpen(false)} className="block">
                    <div className="flex items-center gap-4 px-4 py-4 rounded-xl font-medium bg-muted/50 text-foreground">
                      <item.icon className="w-5 h-5 text-primary" />
                      {item.name}
                    </div>
                  </Link>
                ))}
                <Link href="/profile" onClick={() => setIsMobileMenuOpen(false)} className="block mt-4">
                  <div className="flex items-center gap-4 px-4 py-4 rounded-xl font-medium bg-primary/10 text-primary">
                    <User className="w-5 h-5" />
                    Profile & Rewards
                  </div>
                </Link>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="flex-1 md:ml-72 flex flex-col min-h-screen pt-16 md:pt-0">
        <div className="flex-1 w-full max-w-6xl mx-auto p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}

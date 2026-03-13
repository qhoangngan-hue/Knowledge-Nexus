import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sparkles, GraduationCap, Trophy, Users, BookOpen,
  ArrowRight, Zap, UploadCloud, Coins, MessageSquare,
  CalendarDays, ChevronDown, User
} from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";

const DEMO_PERSONAS = [
  { name: "Alex Nguyen", emoji: "👨‍🎓" },
  { name: "Sam Tran", emoji: "👩‍🎓" },
  { name: "Jordan Lee", emoji: "🧑‍🎓" },
  { name: "Mia Pham", emoji: "👩‍💻" },
];

const steps = [
  { icon: GraduationCap, title: "Sign in or try a demo persona", desc: "Pick a demo name to jump straight in — no account needed. Each persona is a separate student you can switch between to test conversations.", color: "from-violet-500 to-purple-600" },
  { icon: BookOpen, title: "Browse the resource library", desc: "Search notes, past papers, essays and flashcards by subject. Download what you need and rate resources to help others.", color: "from-blue-500 to-cyan-500" },
  { icon: UploadCloud, title: "Publish your notes", desc: "Hit \"Publish Notes\" in the sidebar. Every approved upload earns you Coins and XP automatically.", color: "from-emerald-500 to-teal-500" },
  { icon: Coins, title: "Earn coins, XP & badges", desc: "Coins unlock premium downloads. XP levels you up. Badges are awarded for milestones like your first upload.", color: "from-yellow-400 to-orange-500" },
  { icon: MessageSquare, title: "Chat in subject channels", desc: "Join channels like Mathematics or Biology. Ask questions and get help from classmates and verified mentors.", color: "from-pink-500 to-rose-500" },
  { icon: CalendarDays, title: "Track exams on the calendar", desc: "Add upcoming exams and deadlines to never miss an important date. Click any day to add an event.", color: "from-indigo-500 to-violet-500" },
];

const quickFacts = [
  { icon: BookOpen, value: "1,000+", label: "Study resources" },
  { icon: Users, value: "10+", label: "Subject channels" },
  { icon: Trophy, value: "10", label: "Badges to unlock" },
  { icon: Zap, value: "Free", label: "Always free" },
];

export default function Login() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [customName, setCustomName] = useState("");
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const handleDemoLogin = async (name: string) => {
    if (!name.trim()) { setError("Please enter a name first."); return; }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name: name.trim() }),
      });
      if (!res.ok) throw new Error("Server error");
      await queryClient.invalidateQueries();
      setLocation("/");
    } catch {
      setError("Couldn't connect — please try again in a moment.");
      setLoading(false);
    }
  };

  const handleReplitSignIn = async () => {
    // Clear demo cookie first, then Replit proxy headers auto-authenticate
    await fetch("/api/auth/signout", { method: "POST", credentials: "include" });
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">

      {/* ── Hero ── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-4 py-16">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-secondary/5 pointer-events-none" />
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 w-full max-w-4xl"
        >
          {/* Logo */}
          <div className="flex items-center justify-center gap-3 mb-10">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-xl shadow-primary/25">
              <Sparkles className="text-white w-6 h-6" />
            </div>
            <span className="font-black text-3xl bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
              StudyShare
            </span>
          </div>

          {/* Headline */}
          <div className="text-center mb-10 space-y-4">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-sm font-bold">
              <Zap className="w-4 h-4" /> The student knowledge hub
            </div>
            <h1 className="text-5xl md:text-6xl font-black text-foreground leading-tight">
              Study smarter,<br />
              <span className="text-primary">earn rewards.</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-xl mx-auto">
              Share your notes, download study materials, chat with classmates, and level up your academic game — all in one place.
            </p>
          </div>

          {/* Stats */}
          <div className="flex flex-wrap justify-center gap-3 mb-10">
            {quickFacts.map((f) => (
              <div key={f.label} className="flex items-center gap-2 bg-card border border-border rounded-xl px-4 py-2.5 shadow-sm">
                <f.icon className="w-4 h-4 text-primary" />
                <span className="font-black text-foreground">{f.value}</span>
                <span className="text-muted-foreground text-sm">{f.label}</span>
              </div>
            ))}
          </div>

          {/* Sign-in card */}
          <div className="max-w-md mx-auto bg-card/80 backdrop-blur-xl border border-border/50 rounded-3xl shadow-2xl p-8">
            <p className="font-bold text-foreground mb-5 text-lg text-center">Get started in seconds</p>

            {/* Custom name input */}
            <div className="mb-4">
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Enter your name..."
                  value={customName}
                  onChange={e => setCustomName(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleDemoLogin(customName)}
                  className="pl-10 h-12 rounded-2xl bg-muted/50"
                />
              </div>
            </div>

            {/* Quick personas */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              {DEMO_PERSONAS.map(p => (
                <button
                  key={p.name}
                  onClick={() => { setCustomName(p.name); handleDemoLogin(p.name); }}
                  disabled={loading}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-muted/60 hover:bg-primary/10 hover:text-primary border border-border hover:border-primary/30 transition-all text-sm font-semibold text-left"
                >
                  <span>{p.emoji}</span> {p.name}
                </button>
              ))}
            </div>

            <Button
              onClick={() => handleDemoLogin(customName)}
              disabled={loading}
              size="lg"
              className="w-full h-12 text-base font-bold rounded-2xl bg-gradient-to-r from-primary to-secondary hover:opacity-90 shadow-lg shadow-primary/25 text-white mb-4"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Signing in...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5" /> Enter with this name
                </span>
              )}
            </Button>

            <div className="flex items-center gap-3 text-muted-foreground text-sm mb-4">
              <div className="flex-1 h-px bg-border" />
              <span>or sign in with your account</span>
              <div className="flex-1 h-px bg-border" />
            </div>

            <Button
              onClick={handleReplitSignIn}
              variant="outline"
              size="lg"
              className="w-full h-12 text-base font-bold rounded-2xl border-2"
            >
              Sign in with Replit <ArrowRight className="ml-2 w-4 h-4" />
            </Button>

            {error && (
              <p className="text-xs text-destructive bg-destructive/10 rounded-xl px-3 py-2 mt-3 text-center">
                {error}
              </p>
            )}
            <p className="text-xs text-muted-foreground mt-3 text-center">
              Pick a persona above to chat as different students — great for testing conversations.
            </p>
          </div>

          <div className="flex flex-col items-center gap-1 mt-12 text-muted-foreground">
            <p className="text-sm">Scroll down to see how it works</p>
            <ChevronDown className="w-5 h-5 animate-bounce" />
          </div>
        </motion.div>
      </section>

      {/* ── How it works ── */}
      <section className="bg-muted/40 border-y border-border/50 py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <span className="inline-block bg-primary/10 text-primary font-bold text-sm px-4 py-1.5 rounded-full mb-4">How it works</span>
            <h2 className="text-4xl font-black text-foreground">Six steps to academic success</h2>
            <p className="text-muted-foreground mt-3 text-lg max-w-xl mx-auto">
              From your first login to leaderboard champion — here's exactly how StudyShare works.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-5">
            {steps.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm flex gap-5"
              >
                <div className={`shrink-0 w-12 h-12 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center shadow-md`}>
                  <step.icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <span className="text-xs font-black text-muted-foreground/60 tracking-widest">STEP 0{i + 1}</span>
                  <h3 className="font-bold text-foreground text-base mb-1">{step.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Bottom CTA ── */}
      <section className="py-20 px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-lg mx-auto space-y-6"
        >
          <h2 className="text-4xl font-black text-foreground">Ready to start?</h2>
          <p className="text-muted-foreground text-lg">Enter your name above and jump straight in.</p>
          <div className="flex gap-3 max-w-sm mx-auto">
            {DEMO_PERSONAS.slice(0, 2).map(p => (
              <Button
                key={p.name}
                onClick={() => handleDemoLogin(p.name)}
                disabled={loading}
                variant="outline"
                className="flex-1 rounded-2xl font-bold"
              >
                {p.emoji} {p.name.split(" ")[0]}
              </Button>
            ))}
          </div>
        </motion.div>
      </section>
    </div>
  );
}

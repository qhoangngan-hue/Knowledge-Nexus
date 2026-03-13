import { Button } from "@/components/ui/button";
import {
  Sparkles, GraduationCap, Trophy, Users, BookOpen,
  ArrowRight, Zap, UploadCloud, Coins, MessageSquare,
  Download, Star, CalendarDays, ChevronDown
} from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";

const steps = [
  {
    number: "01",
    icon: GraduationCap,
    title: "Sign in or try the demo",
    desc: "Click \"Try Demo\" to jump straight in — no account needed. Everything is fully unlocked so you can explore the whole platform.",
    color: "from-violet-500 to-purple-600",
    bg: "bg-violet-50 text-violet-600",
  },
  {
    number: "02",
    icon: BookOpen,
    title: "Browse the resource library",
    desc: "Search thousands of notes, past papers, essays and flashcards by subject. Download what you need and rate resources to help fellow students.",
    color: "from-blue-500 to-cyan-500",
    bg: "bg-blue-50 text-blue-600",
  },
  {
    number: "03",
    icon: UploadCloud,
    title: "Publish your own notes",
    desc: "Hit \"Publish Notes\" in the sidebar, fill in the title and subject, paste your content and submit. Every approved upload earns you Coins and XP.",
    color: "from-emerald-500 to-teal-500",
    bg: "bg-emerald-50 text-emerald-600",
  },
  {
    number: "04",
    icon: Coins,
    title: "Earn coins, XP & badges",
    desc: "Coins let you unlock premium downloads. XP levels you up and moves you up the leaderboard. Badges are awarded for milestones like your first upload.",
    color: "from-yellow-400 to-orange-500",
    bg: "bg-yellow-50 text-yellow-600",
  },
  {
    number: "05",
    icon: MessageSquare,
    title: "Chat in subject channels",
    desc: "Join channels like Mathematics, Biology or Computer Science. Ask questions, share links and get help from classmates and verified mentors.",
    color: "from-pink-500 to-rose-500",
    bg: "bg-pink-50 text-pink-600",
  },
  {
    number: "06",
    icon: CalendarDays,
    title: "Track exams on the calendar",
    desc: "Add your upcoming exams and deadlines to the study calendar so you never miss an important date.",
    color: "from-indigo-500 to-violet-500",
    bg: "bg-indigo-50 text-indigo-600",
  },
];

const quickFacts = [
  { icon: BookOpen, value: "1,000+", label: "Study resources" },
  { icon: Users, value: "10+", label: "Subject channels" },
  { icon: Trophy, value: "10", label: "Badges to unlock" },
  { icon: Star, value: "Free", label: "Always free to join" },
];

export default function Login() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const handleDemoLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name: "Demo Student" }),
      });
      if (!res.ok) throw new Error("Server error");
      await queryClient.invalidateQueries();
      setLocation("/");
    } catch {
      setError("Couldn't connect — please try again in a moment.");
      setLoading(false);
    }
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

          {/* Stats row */}
          <div className="flex flex-wrap justify-center gap-4 mb-10">
            {quickFacts.map((f) => (
              <div key={f.label} className="flex items-center gap-2 bg-card border border-border rounded-xl px-4 py-2.5 shadow-sm">
                <f.icon className="w-4 h-4 text-primary" />
                <span className="font-black text-foreground">{f.value}</span>
                <span className="text-muted-foreground text-sm">{f.label}</span>
              </div>
            ))}
          </div>

          {/* Sign-in card */}
          <div className="max-w-sm mx-auto bg-card/80 backdrop-blur-xl border border-border/50 rounded-3xl shadow-2xl p-8 text-center">
            <p className="font-bold text-foreground mb-5 text-lg">Get started in seconds</p>

            <div className="space-y-3">
              <Button
                onClick={handleDemoLogin}
                disabled={loading}
                size="lg"
                className="w-full h-12 text-base font-bold rounded-2xl bg-gradient-to-r from-primary to-secondary hover:opacity-90 shadow-lg shadow-primary/25 text-white"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    Entering...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <GraduationCap className="w-5 h-5" /> Try Demo — No sign-up needed
                  </span>
                )}
              </Button>

              <div className="flex items-center gap-3 text-muted-foreground text-sm">
                <div className="flex-1 h-px bg-border" />
                <span>or</span>
                <div className="flex-1 h-px bg-border" />
              </div>

              <Button
                onClick={() => { window.location.href = "https://replit.com/login"; }}
                variant="outline"
                size="lg"
                className="w-full h-12 text-base font-bold rounded-2xl border-2"
              >
                Sign in with Replit <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </div>

            {error && (
              <p className="text-xs text-destructive bg-destructive/10 rounded-xl px-3 py-2 mt-3">
                {error}
              </p>
            )}
          </div>

          {/* Scroll hint */}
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
            <span className="inline-block bg-primary/10 text-primary font-bold text-sm px-4 py-1.5 rounded-full mb-4">
              How it works
            </span>
            <h2 className="text-4xl font-black text-foreground">Six steps to academic success</h2>
            <p className="text-muted-foreground mt-3 text-lg max-w-xl mx-auto">
              From your first login to leaderboard champion — here's exactly how StudyShare works.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {steps.map((step, i) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm flex gap-5"
              >
                <div className="shrink-0">
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center shadow-md`}>
                    <step.icon className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-xs font-black text-muted-foreground/60 tracking-widest">STEP {step.number}</span>
                  </div>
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
          <p className="text-muted-foreground text-lg">
            Jump straight into the demo — no account, no email, no waiting.
          </p>
          <Button
            onClick={handleDemoLogin}
            disabled={loading}
            size="lg"
            className="h-13 px-10 text-base font-bold rounded-2xl bg-gradient-to-r from-primary to-secondary hover:opacity-90 shadow-lg shadow-primary/25 text-white"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                Entering...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5" /> Try Demo Free
              </span>
            )}
          </Button>
          {error && (
            <p className="text-xs text-destructive">{error}</p>
          )}
        </motion.div>
      </section>

    </div>
  );
}

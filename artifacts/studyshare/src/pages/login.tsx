import { Button } from "@/components/ui/button";
import { Sparkles, GraduationCap, Trophy, Users, BookOpen, Star, ArrowRight, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";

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

  const handleReplitLogin = () => {
    window.location.href = "https://replit.com/login";
  };

  const features = [
    { icon: BookOpen, label: "Resource Library", desc: "Access 1000+ study materials", color: "text-blue-500 bg-blue-50" },
    { icon: Trophy, label: "Earn Coins & XP", desc: "Get rewarded for sharing notes", color: "text-yellow-500 bg-yellow-50" },
    { icon: Users, label: "Subject Channels", desc: "Discuss with classmates & mentors", color: "text-purple-500 bg-purple-50" },
    { icon: Star, label: "Badges", desc: "Unlock achievements as you contribute", color: "text-green-500 bg-green-50" },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-background p-4">
      <div className="absolute inset-0 z-0">
        <img
          src={`${import.meta.env.BASE_URL}images/hero-bg.png`}
          alt=""
          className="w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-background/90 via-background/70 to-background/90 backdrop-blur-2xl" />
      </div>

      <div className="relative z-10 w-full max-w-5xl grid md:grid-cols-2 gap-8 items-center">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="hidden md:block space-y-6"
        >
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-sm font-bold">
              <Zap className="w-4 h-4" /> Knowledge sharing platform
            </div>
            <h2 className="text-5xl font-black text-foreground leading-tight">
              Study smarter,<br />
              <span className="text-primary">earn rewards.</span>
            </h2>
            <p className="text-xl text-muted-foreground">
              Share your notes. Earn coins. Climb the leaderboard.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {features.map((f) => (
              <motion.div
                key={f.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="p-4 rounded-2xl bg-card/80 backdrop-blur border border-border/50 shadow-sm"
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${f.color}`}>
                  <f.icon className="w-5 h-5" />
                </div>
                <p className="font-bold text-sm text-foreground">{f.label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="w-full bg-card/70 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 p-8 text-center"
        >
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-xl shadow-primary/30 mb-6">
            <Sparkles className="w-8 h-8 text-white" />
          </div>

          <h1 className="text-3xl font-black text-foreground mb-1">StudyShare</h1>
          <p className="text-muted-foreground mb-8">The student knowledge hub</p>

          <div className="space-y-3">
            <Button
              onClick={handleDemoLogin}
              disabled={loading}
              size="lg"
              className="w-full h-13 text-base font-bold rounded-2xl bg-gradient-to-r from-primary to-secondary hover:opacity-90 shadow-lg shadow-primary/25"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Entering...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5" /> Try Demo — Start Instantly
                </span>
              )}
            </Button>

            <div className="flex items-center gap-3 text-muted-foreground text-sm">
              <div className="flex-1 h-px bg-border" />
              <span>or</span>
              <div className="flex-1 h-px bg-border" />
            </div>

            <Button
              onClick={handleReplitLogin}
              variant="outline"
              size="lg"
              className="w-full h-13 text-base font-bold rounded-2xl border-2"
            >
              Sign in with Replit <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>

          {error && (
            <p className="text-xs text-destructive bg-destructive/10 rounded-xl px-3 py-2 mt-2">
              {error}
            </p>
          )}

          <p className="text-xs text-muted-foreground mt-4">
            Demo mode gives you full access to explore all features.
          </p>
        </motion.div>
      </div>
    </div>
  );
}

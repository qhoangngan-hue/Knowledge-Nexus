import { Button } from "@/components/ui/button";
import { Sparkles, GraduationCap, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function Login() {
  const handleLogin = () => {
    // Mock login action - normally would redirect to /api/auth/login or similar
    window.location.reload(); 
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-background">
      {/* Decorative Background */}
      <div className="absolute inset-0 z-0">
        <img 
          src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
          alt="Abstract Background" 
          className="w-full h-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-background/80 backdrop-blur-3xl" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 w-full max-w-md p-8 bg-card/60 backdrop-blur-xl rounded-[2rem] shadow-2xl border border-white/20 text-center"
      >
        <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-xl shadow-primary/30 mb-8 rotate-3">
          <Sparkles className="w-10 h-10 text-white" />
        </div>
        
        <h1 className="text-4xl font-display font-bold text-foreground mb-3">StudyShare</h1>
        <p className="text-muted-foreground text-lg mb-8">
          The collaborative knowledge hub where students share, learn, and earn rewards.
        </p>

        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-primary/5 border border-primary/10 text-left">
             <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5 text-primary" />
             </div>
             <div>
                <p className="font-bold text-sm text-foreground">Access Premium Notes</p>
                <p className="text-xs text-muted-foreground">Find top-tier study materials.</p>
             </div>
          </div>
        </div>

        <Button 
          onClick={handleLogin}
          className="w-full mt-8 h-14 text-lg font-bold rounded-2xl bg-gradient-to-r from-primary to-secondary hover:opacity-90 shadow-lg shadow-primary/25 transition-all hover:-translate-y-1"
        >
          Sign in to start learning <ArrowRight className="ml-2 w-5 h-5" />
        </Button>
      </motion.div>
    </div>
  );
}

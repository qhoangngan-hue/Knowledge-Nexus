import { useListChannels } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { MessageSquare, Users, Hash } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";

export default function Channels() {
  const { data, isLoading } = useListChannels();

  const channels = data?.channels || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-4xl font-display font-extrabold text-foreground mb-2">Subject Channels</h1>
        <p className="text-muted-foreground text-lg">Discuss strategies, ask questions, and help peers in subject-specific forums.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {channels.map((channel, i) => (
          <motion.div key={channel.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <Link href={`/channels/${channel.id}`}>
              <Card className="p-6 h-full rounded-[1.5rem] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-border/50 cursor-pointer group bg-card hover:border-primary/30 relative overflow-hidden">
                <div className="absolute -right-6 -top-6 w-24 h-24 bg-primary/5 rounded-full group-hover:bg-primary/10 transition-colors"></div>
                <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                  <Hash className="w-6 h-6" />
                </div>
                <h3 className="font-display font-bold text-xl mb-2 group-hover:text-primary transition-colors">{channel.name}</h3>
                <p className="text-muted-foreground text-sm line-clamp-2 mb-6">{channel.description}</p>
                
                <div className="flex items-center gap-4 mt-auto pt-4 border-t border-border/50 text-sm font-medium text-muted-foreground">
                  <span className="flex items-center gap-1.5"><Users className="w-4 h-4" /> {channel.memberCount}</span>
                  <span className="flex items-center gap-1.5"><MessageSquare className="w-4 h-4" /> {channel.messageCount}</span>
                </div>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

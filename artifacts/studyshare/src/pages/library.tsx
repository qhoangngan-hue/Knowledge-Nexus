import { useListResources, ListResourcesLevel } from "@workspace/api-client-react";
import { useState } from "react";
import { ResourceCard } from "@/components/resource-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, SlidersHorizontal, Loader2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion } from "framer-motion";

export default function Library() {
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState<ListResourcesLevel | "ALL">("ALL");
  const [type, setType] = useState<string>("ALL");

  const { data, isLoading } = useListResources({
    search: search || undefined,
    level: level !== "ALL" ? level : undefined,
    type: type !== "ALL" ? type : undefined,
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-display font-extrabold text-foreground mb-2">Resource Library</h1>
          <p className="text-muted-foreground text-lg">Discover high-quality study materials shared by top students.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input 
              placeholder="Search subjects, topics..." 
              className="pl-10 h-12 rounded-xl border-border bg-card shadow-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={level} onValueChange={(v: any) => setLevel(v)}>
            <SelectTrigger className="h-12 rounded-xl bg-card border-border sm:w-[140px]">
              <SelectValue placeholder="Level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Levels</SelectItem>
              {Object.values(ListResourcesLevel).map(l => (
                <SelectItem key={l} value={l}>{l}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger className="h-12 rounded-xl bg-card border-border sm:w-[140px]">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Types</SelectItem>
              <SelectItem value="notes">Notes</SelectItem>
              <SelectItem value="flashcards">Flashcards</SelectItem>
              <SelectItem value="past-paper">Past Papers</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
          <p className="mt-4 text-muted-foreground font-medium">Searching library...</p>
        </div>
      ) : data?.resources.length === 0 ? (
        <div className="text-center py-24 bg-card/50 rounded-3xl border-2 border-dashed border-border">
          <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-bold text-foreground">No resources found</h3>
          <p className="text-muted-foreground mt-2 max-w-md mx-auto">We couldn't find any materials matching your filters. Try adjusting your search or be the first to upload!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {data?.resources.map((resource, i) => (
            <motion.div 
              key={resource.id} 
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              transition={{ delay: i * 0.05, duration: 0.3 }}
            >
              <ResourceCard resource={resource} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

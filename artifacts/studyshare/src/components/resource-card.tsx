import { Resource } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, Download, Heart, FileText, Video, Book } from "lucide-react";
import { Link } from "wouter";

export function ResourceCard({ resource }: { resource: Resource }) {
  const getIcon = (type: string) => {
    switch (type) {
      case 'youtube': return <Video className="w-5 h-5 text-red-500" />;
      case 'flashcards': return <Book className="w-5 h-5 text-blue-500" />;
      default: return <FileText className="w-5 h-5 text-primary" />;
    }
  };

  const getSubjectColor = (subject: string) => {
    const colors = ['bg-blue-100 text-blue-800', 'bg-green-100 text-green-800', 'bg-purple-100 text-purple-800', 'bg-orange-100 text-orange-800'];
    const index = subject.length % colors.length;
    return colors[index];
  };

  return (
    <Link href={`/resources/${resource.id}`} className="block h-full">
      <Card className="h-full p-5 hover:shadow-xl hover:border-primary/30 transition-all duration-300 flex flex-col bg-card/50 backdrop-blur-sm group cursor-pointer border-border/60">
        <div className="flex justify-between items-start mb-4">
          <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-sm">
            {getIcon(resource.type)}
          </div>
          <div className="flex flex-col items-end gap-2">
            <Badge variant="secondary" className="font-bold bg-background shadow-sm">{resource.level}</Badge>
            <div className="flex items-center gap-1 text-sm font-bold text-accent">
              <Star className="w-4 h-4 fill-accent text-accent" />
              {resource.averageRating.toFixed(1)}
            </div>
          </div>
        </div>

        <div className="flex-1">
          <Badge className={`mb-3 border-0 ${getSubjectColor(resource.subject)}`}>
            {resource.subject}
          </Badge>
          <h3 className="font-display font-bold text-lg text-foreground line-clamp-2 leading-tight mb-2 group-hover:text-primary transition-colors">
            {resource.title}
          </h3>
          <p className="text-muted-foreground text-sm line-clamp-2 leading-relaxed">
            {resource.description}
          </p>
        </div>

        <div className="mt-6 pt-4 border-t border-border/50 flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-2 font-medium">
            <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs">
              {resource.isAnonymous ? '?' : (resource.uploaderName?.charAt(0) || 'U')}
            </div>
            {resource.isAnonymous ? 'Anonymous' : resource.uploaderName}
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1"><Download className="w-3.5 h-3.5" /> {resource.downloadCount}</span>
            {resource.isFavorited && <Heart className="w-3.5 h-3.5 fill-red-500 text-red-500" />}
          </div>
        </div>
      </Card>
    </Link>
  );
}

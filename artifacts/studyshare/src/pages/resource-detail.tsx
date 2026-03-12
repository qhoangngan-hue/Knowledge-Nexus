import { useParams } from "wouter";
import { useGetResource, useDownloadResource, useToggleFavorite, useRateResource } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Download, Heart, Star, FileText, ArrowLeft, User, Calendar, ExternalLink } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function ResourceDetail() {
  const { id } = useParams<{ id: string }>();
  const resourceId = parseInt(id || "0", 10);
  const { toast } = useToast();
  
  const { data: resource, isLoading } = useGetResource(resourceId);
  const downloadMutation = useDownloadResource();
  const favoriteMutation = useToggleFavorite();
  const rateMutation = useRateResource();

  const [rating, setRating] = useState(5);
  const [isRateOpen, setIsRateOpen] = useState(false);

  if (isLoading || !resource) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  const handleDownload = () => {
    downloadMutation.mutate({ data: { resourceId } }, {
      onSuccess: (res) => {
        if (res.success && res.fileUrl) {
          window.open(res.fileUrl, '_blank');
          toast({ title: "Download started!", description: `You have ${res.downloadsRemaining} downloads remaining.` });
        } else {
          toast({ title: "Download failed", description: "Not enough quota or invalid file.", variant: "destructive" });
        }
      },
      onError: (err: any) => {
        toast({ title: "Error", description: err.message || "Failed to download", variant: "destructive" });
      }
    });
  };

  const handleFavorite = () => {
    favoriteMutation.mutate({ id: resourceId }, {
      onSuccess: (res) => {
        toast({ title: res.isFavorited ? "Added to favorites" : "Removed from favorites" });
      }
    });
  };

  const handleRate = () => {
    rateMutation.mutate({ id: resourceId, data: { rating } }, {
      onSuccess: () => {
        setIsRateOpen(false);
        toast({ title: "Thank you for rating!" });
      }
    });
  };

  return (
    <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-500">
      <Link href="/resources" className="inline-flex items-center text-muted-foreground hover:text-primary mb-6 transition-colors font-medium">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Library
      </Link>

      <div className="bg-card rounded-[2rem] p-8 md:p-12 shadow-2xl shadow-black/5 border border-border relative overflow-hidden">
        {/* Decorative background shape */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

        <div className="relative z-10">
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <Badge className="bg-primary/10 text-primary hover:bg-primary/20 border-0 px-3 py-1 text-sm">{resource.subject}</Badge>
            <Badge variant="secondary" className="px-3 py-1 text-sm">{resource.level}</Badge>
            <Badge variant="outline" className="px-3 py-1 text-sm border-dashed flex items-center gap-1">
              <FileText className="w-3 h-3" /> {resource.type}
            </Badge>
          </div>

          <h1 className="text-4xl md:text-5xl font-display font-extrabold text-foreground mb-6 leading-tight">
            {resource.title}
          </h1>

          <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground mb-10 pb-8 border-b border-border/60">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-secondary/20 text-secondary flex items-center justify-center font-bold">
                {resource.isAnonymous ? '?' : (resource.uploaderName?.charAt(0) || 'U')}
              </div>
              <span className="font-medium text-foreground">{resource.isAnonymous ? 'Anonymous' : resource.uploaderName}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" /> {format(new Date(resource.createdAt), 'MMM d, yyyy')}
            </div>
            <div className="flex items-center gap-2 text-accent font-bold bg-accent/10 px-3 py-1 rounded-full">
              <Star className="w-4 h-4 fill-accent" /> {resource.averageRating.toFixed(1)} ({resource.ratingCount} reviews)
            </div>
          </div>

          <div className="prose prose-lg dark:prose-invert max-w-none mb-12 text-muted-foreground leading-relaxed">
            <p>{resource.description}</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 bg-muted/30 p-6 rounded-2xl border border-border/50">
            <Button 
              size="lg" 
              className="w-full sm:w-auto h-14 px-8 text-lg font-bold rounded-xl bg-gradient-to-r from-primary to-primary/80 hover:scale-105 transition-transform shadow-xl shadow-primary/25"
              onClick={handleDownload}
              disabled={downloadMutation.isPending}
            >
              {downloadMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Download className="mr-2 w-5 h-5" /> Download PDF</>}
            </Button>

            {resource.externalUrl && (
              <Button size="lg" variant="outline" className="w-full sm:w-auto h-14 rounded-xl border-2" onClick={() => window.open(resource.externalUrl, '_blank')}>
                <ExternalLink className="mr-2 w-5 h-5" /> Open Link
              </Button>
            )}

            <div className="flex items-center gap-2 ml-auto w-full sm:w-auto">
              <Button size="icon" variant="outline" className={`h-14 w-14 rounded-xl border-2 transition-colors ${resource.isFavorited ? 'border-red-200 bg-red-50' : ''}`} onClick={handleFavorite}>
                <Heart className={`w-6 h-6 ${resource.isFavorited ? 'fill-red-500 text-red-500' : 'text-muted-foreground'}`} />
              </Button>

              <Dialog open={isRateOpen} onOpenChange={setIsRateOpen}>
                <DialogTrigger asChild>
                  <Button size="icon" variant="outline" className="h-14 w-14 rounded-xl border-2">
                    <Star className="w-6 h-6 text-accent" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md rounded-3xl">
                  <DialogHeader>
                    <DialogTitle className="text-2xl font-display text-center">Rate this resource</DialogTitle>
                  </DialogHeader>
                  <div className="flex justify-center gap-2 py-6">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button key={star} onClick={() => setRating(star)} className="p-2 transition-transform hover:scale-110 focus:outline-none">
                        <Star className={`w-10 h-10 ${star <= rating ? 'fill-accent text-accent' : 'text-muted stroke-1'}`} />
                      </button>
                    ))}
                  </div>
                  <Button onClick={handleRate} disabled={rateMutation.isPending} className="w-full h-12 text-lg rounded-xl">
                    {rateMutation.isPending ? "Submitting..." : "Submit Rating"}
                  </Button>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useListMentors } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShieldCheck, MessageCircle } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Mentors() {
  const { data } = useListMentors();

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h1 className="text-4xl font-display font-extrabold text-foreground mb-4">Meet the Mentors</h1>
        <p className="text-muted-foreground text-lg">Subject ambassadors here to ensure quality and guide you through your studies.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data?.mentors.map((mentor) => (
          <Card key={mentor.id} className="p-6 rounded-[2rem] border border-border hover:shadow-xl transition-all duration-300 bg-card text-center group">
            <div className="relative inline-block mb-4">
              <Avatar className="w-24 h-24 border-4 border-card shadow-lg mx-auto">
                <AvatarImage src={mentor.avatarUrl || ''} />
                <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white text-2xl font-bold">
                  {mentor.isAnonymous ? 'M' : mentor.displayName.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-2 -right-2 bg-card rounded-full p-1 shadow-sm">
                <div className="bg-accent text-accent-foreground p-1.5 rounded-full">
                  <ShieldCheck className="w-4 h-4" />
                </div>
              </div>
            </div>
            
            <h3 className="font-display font-bold text-xl text-foreground mb-1">{mentor.isAnonymous ? 'Anonymous Mentor' : mentor.displayName}</h3>
            <p className="text-sm text-muted-foreground mb-4 line-clamp-2 min-h-[40px]">{mentor.bio}</p>
            
            <div className="flex flex-wrap justify-center gap-2 mb-6">
              {mentor.subjects.map(sub => (
                <Badge key={sub} variant="secondary" className="bg-primary/10 text-primary border-0">{sub}</Badge>
              ))}
            </div>
            
            <Button variant="outline" className="w-full rounded-xl border-2 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors">
              <MessageCircle className="w-4 h-4 mr-2" /> Message
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}

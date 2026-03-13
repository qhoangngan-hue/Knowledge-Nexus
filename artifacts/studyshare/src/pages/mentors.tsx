import { useListMentors } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ShieldCheck, MessageCircle, Send, Loader2, CheckCircle } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { useState } from "react";
import { useLocation } from "wouter";

export default function Mentors() {
  const { data } = useListMentors();
  const [, setLocation] = useLocation();

  const [selectedMentor, setSelectedMentor] = useState<{ id: number; userId: number; name: string } | null>(null);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleOpenMessage = (mentor: { id: number; userId: number; displayName: string }) => {
    setSelectedMentor({ id: mentor.id, userId: mentor.userId, name: mentor.displayName });
    setMessage("");
    setSent(false);
    setError(null);
  };

  const handleSend = async () => {
    if (!message.trim() || !selectedMentor) return;
    setSending(true);
    setError(null);
    try {
      // Create or find a DM channel with this mentor
      const dmRes = await fetch("/api/channels/dm", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mentorUserId: selectedMentor.userId, mentorName: selectedMentor.name }),
      });
      if (!dmRes.ok) throw new Error("Could not open conversation");
      const { channelId } = await dmRes.json();

      // Send the message
      const msgRes = await fetch(`/api/channels/${channelId}/messages`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: message.trim() }),
      });
      if (!msgRes.ok) throw new Error("Could not send message");

      setSent(true);
      setTimeout(() => {
        setSelectedMentor(null);
        setLocation(`/channels/${channelId}`);
      }, 1200);
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h1 className="text-4xl font-display font-extrabold text-foreground mb-4">Meet the Mentors</h1>
        <p className="text-muted-foreground text-lg">
          Subject ambassadors here to guide you through your studies. Click "Message" to reach out directly.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data?.mentors.map((mentor) => (
          <Card key={mentor.id} className="p-6 rounded-[2rem] border border-border hover:shadow-xl transition-all duration-300 bg-card text-center group">
            <div className="relative inline-block mb-4">
              <Avatar className="w-24 h-24 border-4 border-card shadow-lg mx-auto">
                <AvatarImage src={mentor.avatarUrl || ""} />
                <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white text-2xl font-bold">
                  {mentor.isAnonymous ? "M" : mentor.displayName.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-2 -right-2 bg-card rounded-full p-1 shadow-sm">
                <div className="bg-accent text-accent-foreground p-1.5 rounded-full">
                  <ShieldCheck className="w-4 h-4" />
                </div>
              </div>
            </div>

            <h3 className="font-display font-bold text-xl text-foreground mb-1">
              {mentor.isAnonymous ? "Anonymous Mentor" : mentor.displayName}
            </h3>
            <p className="text-sm text-muted-foreground mb-4 line-clamp-2 min-h-[40px]">{mentor.bio}</p>

            <div className="flex flex-wrap justify-center gap-2 mb-6">
              {mentor.subjects.map(sub => (
                <Badge key={sub} variant="secondary" className="bg-primary/10 text-primary border-0">{sub}</Badge>
              ))}
            </div>

            <Button
              onClick={() => handleOpenMessage({ id: mentor.id, userId: mentor.userId, displayName: mentor.isAnonymous ? "Anonymous Mentor" : mentor.displayName })}
              className="w-full rounded-xl border-2 bg-transparent border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-colors font-bold"
              variant="outline"
            >
              <MessageCircle className="w-4 h-4 mr-2" /> Message
            </Button>
          </Card>
        ))}

        {(!data?.mentors || data.mentors.length === 0) && (
          <div className="col-span-3 text-center py-20 text-muted-foreground">
            <ShieldCheck className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-semibold">No mentors yet.</p>
            <p className="text-sm mt-1">Admins can add mentors from the Admin Panel.</p>
          </div>
        )}
      </div>

      {/* Message Dialog */}
      <Dialog open={!!selectedMentor} onOpenChange={(open) => !open && setSelectedMentor(null)}>
        <DialogContent className="sm:max-w-md rounded-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl font-bold">
              <MessageCircle className="w-5 h-5 text-primary" />
              Message {selectedMentor?.name}
            </DialogTitle>
            <DialogDescription>
              Your message will open a private conversation. You can continue chatting from the Channels section.
            </DialogDescription>
          </DialogHeader>

          {sent ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <CheckCircle className="w-12 h-12 text-green-500" />
              <p className="font-bold text-foreground">Message sent!</p>
              <p className="text-sm text-muted-foreground">Opening your conversation...</p>
            </div>
          ) : (
            <div className="space-y-4 pt-2">
              <Textarea
                placeholder={`Write your message to ${selectedMentor?.name}...`}
                value={message}
                onChange={e => setMessage(e.target.value)}
                className="rounded-xl min-h-[120px] resize-none"
                autoFocus
              />
              {error && (
                <p className="text-sm text-destructive bg-destructive/10 rounded-xl px-3 py-2">{error}</p>
              )}
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1 rounded-xl" onClick={() => setSelectedMentor(null)}>
                  Cancel
                </Button>
                <Button
                  className="flex-1 rounded-xl font-bold"
                  disabled={!message.trim() || sending}
                  onClick={handleSend}
                >
                  {sending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
                  Send Message
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

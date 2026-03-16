import { useParams, Link } from "wouter";
import {
  useListChannelMessages,
  usePostMessage,
  useGetMe,
} from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Send, ShieldCheck, User } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { format } from "date-fns";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function ChannelDetail() {
  const { id } = useParams<{ id: string }>();
  const channelId = parseInt(id || "0", 10);
  const [content, setContent] = useState("");

  const { data: user } = useGetMe();
  const { data, refetch } = useListChannelMessages(channelId, { page: 1 });
  const postMutation = usePostMessage();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const messages = data?.messages ? [...data.messages].reverse() : [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    postMutation.mutate(
      { id: channelId, data: { content } },
      {
        onSuccess: () => {
          setContent("");
          refetch();
        },
      },
    );
  };

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] md:h-[calc(100vh-4rem)] -mt-4 md:-mt-8 -mx-4 md:-mx-8 animate-in fade-in duration-300">
      {/* Chat Header */}
      <div className="bg-card/80 backdrop-blur-xl border-b border-border p-4 flex items-center gap-4 z-10 sticky top-0">
        <Link href="/channels">
          <Button variant="ghost" size="icon" className="rounded-full shrink-0">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h2 className="font-display font-bold text-lg leading-tight">
            Channel Discussion
          </h2>
          <p className="text-xs text-muted-foreground">
            Keep it academic and helpful!
          </p>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-slate-50/50 dark:bg-background">
        {messages.map((msg) => {
          const isMe = msg.authorId === user?.id;
          return (
            <div
              key={msg.id}
              className={`flex gap-3 max-w-[85%] ${isMe ? "ml-auto flex-row-reverse" : ""}`}
            >
              <Avatar className="w-8 h-8 shrink-0 border border-border">
                <AvatarImage src={msg.authorAvatar || ""} />
                <AvatarFallback
                  className={
                    isMe
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary/20 text-secondary"
                  }
                >
                  {msg.authorName.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div
                className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold text-muted-foreground">
                    {isMe ? "You" : msg.authorName}
                  </span>
                  {msg.isMentor && (
                    <ShieldCheck className="w-3 h-3 text-accent" />
                  )}
                  <span className="text-[10px] text-muted-foreground/60">
                    {format(new Date(msg.createdAt), "HH:mm")}
                  </span>
                </div>
                <div
                  className={`p-3.5 rounded-2xl text-sm ${
                    isMe
                      ? "bg-primary text-primary-foreground rounded-tr-none"
                      : "bg-card border border-border/50 text-foreground rounded-tl-none shadow-sm"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-card border-t border-border p-4 shrink-0">
        <form
          onSubmit={handleSend}
          className="max-w-4xl mx-auto flex items-center gap-3"
        >
          <Input
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 h-12 rounded-full bg-muted/50 border-transparent focus-visible:ring-primary/20"
          />
          <Button
            type="submit"
            disabled={!content.trim() || postMutation.isPending}
            className="h-12 w-12 rounded-full shrink-0 bg-primary hover:bg-primary/90 shadow-md shadow-primary/20"
          >
            <Send className="w-5 h-5 -ml-0.5" />
          </Button>
        </form>
      </div>
    </div>
  );
}

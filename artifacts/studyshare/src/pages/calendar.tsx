import {
  useListCalendarEvents,
  useCreateCalendarEvent,
  getListCalendarEventsQueryKey,
} from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  format,
  isSameDay,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
} from "date-fns";
import { CalendarDays, Plus, AlertCircle, BookOpen, Loader2 } from "lucide-react";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

export default function Calendar() {
  const { data } = useListCalendarEvents();
  const events = data?.events || [];
  const queryClient = useQueryClient();

  const [currentDate] = useState(new Date());
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [type, setType] = useState<"exam" | "study-session" | "deadline" | "other">("exam");
  const [error, setError] = useState<string | null>(null);

  const { mutate, isPending } = useCreateCalendarEvent({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCalendarEventsQueryKey() });
        setOpen(false);
        setTitle("");
        setSubject("");
        setEventDate("");
        setType("exam");
        setError(null);
      },
      onError: () => {
        setError("Failed to create event. Please try again.");
      },
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !eventDate) {
      setError("Title and date are required.");
      return;
    }
    setError(null);
    mutate({
      data: {
        title: title.trim(),
        subject: subject.trim() || null,
        eventDate,
        type,
      },
    });
  };

  const getEventIcon = (t: string) => {
    switch (t) {
      case "exam": return <AlertCircle className="w-4 h-4 text-red-500" />;
      case "study-session": return <BookOpen className="w-4 h-4 text-primary" />;
      default: return <CalendarDays className="w-4 h-4 text-secondary" />;
    }
  };

  const typeColor: Record<string, string> = {
    exam: "bg-red-500",
    "study-session": "bg-primary",
    deadline: "bg-orange-500",
    other: "bg-secondary",
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-4xl font-display font-extrabold text-foreground mb-2">Study Calendar</h1>
          <p className="text-muted-foreground text-lg">Keep track of mocks, exams, and study sessions.</p>
        </div>
        <Button
          onClick={() => setOpen(true)}
          className="rounded-xl h-12 px-6 shadow-lg shadow-primary/20 font-bold"
        >
          <Plus className="w-5 h-5 mr-2" /> Add Event
        </Button>
      </div>

      {/* Add Event Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Add a new event</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="ev-title">Title <span className="text-destructive">*</span></Label>
              <Input
                id="ev-title"
                placeholder="e.g. Maths Final Exam"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ev-date">Date <span className="text-destructive">*</span></Label>
              <Input
                id="ev-date"
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select value={type} onValueChange={(v) => setType(v as typeof type)}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="exam">Exam</SelectItem>
                  <SelectItem value="study-session">Study Session</SelectItem>
                  <SelectItem value="deadline">Deadline</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ev-subject">Subject (optional)</Label>
              <Input
                id="ev-subject"
                placeholder="e.g. Biology"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="rounded-xl"
              />
            </div>

            {error && (
              <p className="text-sm text-destructive bg-destructive/10 rounded-xl px-3 py-2">{error}</p>
            )}

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-xl">
                Cancel
              </Button>
              <Button type="submit" disabled={isPending} className="rounded-xl font-bold">
                {isPending ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</>
                ) : (
                  "Add Event"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Calendar Grid + Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card className="p-6 rounded-[2rem] shadow-xl shadow-black/5 border-border/50">
            <div className="mb-6 flex justify-between items-center">
              <h2 className="text-2xl font-display font-bold">{format(currentDate, "MMMM yyyy")}</h2>
            </div>
            <div className="grid grid-cols-7 gap-2 text-center text-sm font-bold text-muted-foreground mb-4">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: monthStart.getDay() }).map((_, i) => (
                <div key={`pad-${i}`} className="h-24 rounded-xl bg-transparent" />
              ))}
              {days.map((day) => {
                const dayEvents = events.filter((e) => isSameDay(new Date(e.eventDate), day));
                const isToday = isSameDay(day, new Date());
                return (
                  <div
                    key={day.toISOString()}
                    className={`h-24 rounded-xl p-2 border relative transition-colors hover:bg-muted/50 cursor-pointer ${isToday ? "border-primary bg-primary/5" : "border-border/50 bg-card"}`}
                    onClick={() => {
                      setEventDate(format(day, "yyyy-MM-dd"));
                      setOpen(true);
                    }}
                  >
                    <span className={`text-sm font-bold ${isToday ? "text-primary" : "text-foreground"}`}>
                      {format(day, "d")}
                    </span>
                    <div className="mt-1 space-y-1 overflow-hidden">
                      {dayEvents.slice(0, 2).map((e) => (
                        <div
                          key={e.id}
                          className="text-[10px] font-medium leading-tight truncate bg-background rounded px-1.5 py-1 border border-border shadow-sm flex items-center gap-1"
                        >
                          <div className={`w-1.5 h-1.5 rounded-full ${typeColor[e.type] ?? "bg-muted"}`} />
                          {e.title}
                        </div>
                      ))}
                      {dayEvents.length > 2 && (
                        <div className="text-[10px] text-muted-foreground pl-1">
                          +{dayEvents.length - 2} more
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground mt-4 text-center">
              Click any day to add an event on that date
            </p>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6 rounded-[2rem] shadow-lg shadow-black/5 border-border/50 bg-card">
            <h3 className="font-display font-bold text-xl mb-6">All Events</h3>
            {events.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground">
                <CalendarDays className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No events yet. Add one!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {events.map((event) => (
                  <div key={event.id} className="flex gap-3 p-3 rounded-2xl hover:bg-muted/50 transition-colors">
                    <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
                      {getEventIcon(event.type)}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-sm leading-tight truncate mb-0.5">{event.title}</h4>
                      <p className="text-xs text-muted-foreground mb-1.5">
                        {format(new Date(event.eventDate), "PPP")}
                      </p>
                      {event.subject && (
                        <Badge variant="outline" className="text-[10px] px-2 py-0 h-5">
                          {event.subject}
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

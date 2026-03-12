import { useListCalendarEvents } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format, isSameMonth, isSameDay, startOfMonth, endOfMonth, eachDayOfInterval } from "date-fns";
import { CalendarDays, Plus, AlertCircle, BookOpen } from "lucide-react";
import { useState } from "react";

export default function Calendar() {
  const { data } = useListCalendarEvents();
  const events = data?.events || [];
  
  const [currentDate] = useState(new Date());
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'exam': return <AlertCircle className="w-4 h-4 text-red-500" />;
      case 'study-session': return <BookOpen className="w-4 h-4 text-primary" />;
      default: return <CalendarDays className="w-4 h-4 text-secondary" />;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-4xl font-display font-extrabold text-foreground mb-2">Study Calendar</h1>
          <p className="text-muted-foreground text-lg">Keep track of mocks, exams, and study sessions.</p>
        </div>
        <Button className="rounded-xl h-12 px-6 shadow-lg shadow-primary/20">
          <Plus className="w-5 h-5 mr-2" /> Add Event
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card className="p-6 rounded-[2rem] shadow-xl shadow-black/5 border-border/50">
            <div className="mb-6 flex justify-between items-center">
              <h2 className="text-2xl font-display font-bold">{format(currentDate, 'MMMM yyyy')}</h2>
            </div>
            <div className="grid grid-cols-7 gap-2 text-center text-sm font-bold text-muted-foreground mb-4">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <div key={d}>{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-2">
              {/* Padding for first day */}
              {Array.from({ length: monthStart.getDay() }).map((_, i) => (
                <div key={`pad-${i}`} className="h-24 rounded-xl bg-transparent" />
              ))}
              
              {days.map((day) => {
                const dayEvents = events.filter(e => isSameDay(new Date(e.eventDate), day));
                const isToday = isSameDay(day, new Date());
                
                return (
                  <div key={day.toISOString()} className={`h-24 rounded-xl p-2 border relative transition-colors hover:bg-muted/50 ${isToday ? 'border-primary bg-primary/5' : 'border-border/50 bg-card'}`}>
                    <span className={`text-sm font-bold ${isToday ? 'text-primary' : 'text-foreground'}`}>{format(day, 'd')}</span>
                    <div className="mt-1 space-y-1 overflow-hidden">
                      {dayEvents.slice(0, 2).map(e => (
                        <div key={e.id} className="text-[10px] font-medium leading-tight truncate bg-background rounded px-1.5 py-1 border border-border shadow-sm flex items-center gap-1">
                          <div className={`w-1.5 h-1.5 rounded-full ${e.type === 'exam' ? 'bg-red-500' : 'bg-primary'}`} />
                          {e.title}
                        </div>
                      ))}
                      {dayEvents.length > 2 && <div className="text-[10px] text-muted-foreground pl-1">+{dayEvents.length - 2} more</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6 rounded-[2rem] shadow-lg shadow-black/5 border-border/50 bg-card">
            <h3 className="font-display font-bold text-xl mb-6">Upcoming Next 7 Days</h3>
            <div className="space-y-4">
              {events.slice(0, 5).map(event => (
                <div key={event.id} className="flex gap-4 p-3 rounded-2xl hover:bg-muted/50 transition-colors">
                  <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center shrink-0">
                    {getEventIcon(event.type)}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm leading-tight mb-1">{event.title}</h4>
                    <p className="text-xs text-muted-foreground mb-2">{format(new Date(event.eventDate), 'PPP')}</p>
                    {event.subject && <Badge variant="outline" className="text-[10px] px-2 py-0 h-5">{event.subject}</Badge>}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

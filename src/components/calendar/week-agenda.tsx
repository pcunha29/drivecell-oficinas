"use client";

import { Plus } from "lucide-react";
import { eventsByDay, formatDayLong, type CalendarEvent } from "@/lib/calendar";
import { cn } from "@/lib/utils";
import { EventChip } from "./event-chip";

type WeekAgendaProps = {
  days: string[];
  events: CalendarEvent[];
  today: string;
  canCreate: boolean;
  onCreate: (day: string, time: string | null) => void;
  onOpen: (event: CalendarEvent) => void;
};

/** Semana no telemóvel: os dias em lista. A grelha de horas só cabia com scroll para o lado e blocos minúsculos. */
export function WeekAgenda({ days, events, today, canCreate, onCreate, onOpen }: WeekAgendaProps) {
  const byDay = eventsByDay(events);
  return (
    <ol className="divide-y divide-border rounded-lg border border-border bg-card">
      {days.map((day) => {
        const dayEvents = byDay.get(day) ?? [];
        return (
          <li key={day} className="px-3 py-1.5">
            <div className="flex min-h-11 items-center justify-between gap-2">
              <h2
                className={cn(
                  "text-sm first-letter:uppercase",
                  dayEvents.length > 0 || day === today ? "font-semibold" : "text-muted-foreground",
                )}
              >
                {formatDayLong(day)}
                {day === today && (
                  <span className="ml-2 rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
                    Hoje
                  </span>
                )}
              </h2>
              {canCreate && (
                <button
                  type="button"
                  onClick={() => onCreate(day, null)}
                  data-medir="calendario:semana_novo"
                  aria-label={`Nova marcação, ${formatDayLong(day)}`}
                  className="-mr-2 flex size-11 shrink-0 touch-manipulation items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Plus className="size-4" aria-hidden />
                </button>
              )}
            </div>
            {dayEvents.length > 0 && (
              <ol className="space-y-2 pb-2">
                {dayEvents.map((event) => (
                  <li key={event.key} className="grid grid-cols-[3.75rem_minmax(0,1fr)] items-start gap-2">
                    <span className="pt-2.5 text-sm tabular-nums text-muted-foreground">
                      {event.start ?? <span className="text-xs">Sem hora</span>}
                      {event.start && event.end && <span className="block whitespace-nowrap text-xs">até {event.end}</span>}
                    </span>
                    <EventChip event={event} variant="row" onClick={() => onOpen(event)} />
                  </li>
                ))}
              </ol>
            )}
          </li>
        );
      })}
    </ol>
  );
}

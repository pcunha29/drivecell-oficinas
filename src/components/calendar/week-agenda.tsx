"use client";

import { Plus } from "lucide-react";
import { eventsByDay, formatDayLong, type CalendarEvent } from "@/lib/calendar";
import { cn } from "@/lib/utils";
import { EventRow } from "./event-chip";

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
    <ol className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
      {days.map((day) => {
        const dayEvents = byDay.get(day) ?? [];
        return (
          <li key={day} className="py-1.5">
            <div className="flex min-h-11 items-center justify-between gap-2 px-3">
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
              <ol className="pb-1.5">
                {dayEvents.map((event) => (
                  <li key={event.key}>
                    <EventRow event={event} onClick={() => onOpen(event)} />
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

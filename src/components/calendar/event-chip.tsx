"use client";

import type { CSSProperties } from "react";
import { CalendarClock, Wrench } from "lucide-react";
import { formatTimeRange, isMuted, type CalendarEvent, type CalendarEventSource } from "@/lib/calendar";
import { cn } from "@/lib/utils";

/*
 * Linguagem das marcações: o ícone (forma e cor) diz se é ordem ou marcação, o texto diz o resto.
 * Nas listas são linhas simples, sem caixa. Só a grelha da semana tem blocos, porque aí o tamanho é a duração:
 * cor lisa no que está por acontecer; contorno e o estado escrito no que já entrou, foi cancelado ou faltou.
 */

const SOURCE = {
  order: { Icon: Wrench, icon: "text-event-order", block: "bg-event-order-bg" },
  manual: { Icon: CalendarClock, icon: "text-event-manual", block: "bg-event-manual-bg" },
} as const;

/** Altura de uma linha de texto dentro de um bloco da grelha, e o que o bloco gasta em margens (px). */
const BLOCK_LINE = 15;
const BLOCK_PADDING = 8;

/** Etiqueta de estado (texto, para a cor não ser o único sinal). */
export function eventStatusLabel(event: CalendarEvent): string | null {
  if (event.source === "order") return event.arrived ? "Já entrou" : null;
  if (event.status === "canceled") return "Cancelada";
  if (event.status === "no_show") return "Faltou";
  return null;
}

/** "Ordem de reparação: 09:30, AA-12-BC, Troca de pastilhas, Ana Silva" (leitores de ecrã). */
export function eventAriaLabel(event: CalendarEvent): string {
  const kind = event.source === "order" ? "Ordem de reparação" : "Marcação";
  const parts = [formatTimeRange(event.start, event.end), event.plate, event.title, event.customerName, eventStatusLabel(event)];
  return `${kind}: ${parts.filter(Boolean).join(", ")}`;
}

/** Ordens: a matrícula identifica o carro. Marcações: o tipo de serviço. */
function eventTexts(event: CalendarEvent): { heading: string; details: string[] } {
  const isOrder = event.source === "order";
  const heading = isOrder ? event.plate || event.title : event.title;
  const details = isOrder ? [event.plate ? event.title : "", event.customerName] : [event.customerName, event.plate];
  return { heading, details: details.filter(Boolean) };
}

function SourceIcon({ source, muted = false, className }: { source: CalendarEventSource; muted?: boolean; className?: string }) {
  const { Icon, icon } = SOURCE[source];
  return <Icon className={cn("shrink-0", muted ? "text-muted-foreground" : icon, className)} aria-hidden />;
}

type EventProps = {
  event: CalendarEvent;
  onClick: () => void;
};

/** Linha das listas (dia, e semana no telemóvel): hora à esquerda, carro ou serviço à direita. Toca-se em toda a largura. */
export function EventRow({ event, onClick }: EventProps) {
  const muted = isMuted(event);
  const status = eventStatusLabel(event);
  const { heading, details } = eventTexts(event);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={eventAriaLabel(event)}
      className="flex min-h-14 w-full touch-manipulation items-start px-3 py-2 text-left text-sm transition-colors hover:bg-muted/50 active:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring md:px-4"
    >
      <span className="w-[4.5rem] shrink-0 tabular-nums text-muted-foreground md:w-20">
        {event.start ?? "Sem hora"}
        {event.start && event.end && <span className="block text-xs leading-5">até {event.end}</span>}
      </span>
      <SourceIcon source={event.source} muted={muted} className="mr-2 mt-0.5 size-4" />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-3">
          <span className={cn("truncate font-medium", muted && "text-muted-foreground", event.status === "canceled" && "line-through")}>
            {heading}
          </span>
          {status && <span className="shrink-0 text-muted-foreground">{status}</span>}
        </span>
        <span className="flex flex-wrap gap-x-3 text-muted-foreground">
          {details.map((detail, i) => (
            <span key={i} className="max-w-full truncate">
              {detail}
            </span>
          ))}
        </span>
      </span>
    </button>
  );
}

type EventBlockProps = EventProps & {
  /** Altura em px, dada pela duração (na faixa «Sem hora» não há: o bloco cresce com o texto). */
  height?: number;
  style?: CSSProperties;
  className?: string;
};

/** Bloco da grelha da semana. Mostra só as linhas que cabem inteiras; o resto fica no aria-label e na dica. */
export function EventBlock({ event, onClick, height, style, className }: EventBlockProps) {
  const muted = isMuted(event);
  const { heading, details } = eventTexts(event);
  const lines = height === undefined ? 4 : Math.max(1, Math.floor((height - BLOCK_PADDING) / BLOCK_LINE));
  const label = eventAriaLabel(event);
  // O estado ocupa o lugar da hora, que a posição na grelha já dá.
  const status = eventStatusLabel(event);
  const single = lines === 1;
  const when = status ?? (event.start ? (single ? event.start : formatTimeRange(event.start, event.end)) : null);

  const detailLines = lines - (when ? 2 : 1);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      style={{ ...style, height }}
      aria-label={label}
      title={label}
      className={cn(
        "@container flex min-w-0 touch-manipulation flex-col overflow-hidden rounded-sm border px-1.5 text-left text-xs leading-[15px] transition-[filter] hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:hover:brightness-125",
        muted ? "border-border bg-card text-muted-foreground" : cn("border-transparent text-foreground", SOURCE[event.source].block),
        single ? "justify-center" : "py-[3px]",
        className,
      )}
    >
      <span className="flex min-w-0 items-center gap-1">
        {/* Três ou mais à mesma hora: sem espaço para os dois, fica o texto (matrícula nas ordens, serviço nas marcações). */}
        <SourceIcon source={event.source} muted={muted} className="size-3.5 @max-[4rem]:hidden" />
        {/* Uma só linha: se a hora (ou o estado) não couber, passa para a linha de baixo, que está escondida. */}
        <span className="flex h-[15px] min-w-0 flex-1 flex-wrap justify-between gap-x-1.5 overflow-hidden">
          <span className={cn("max-w-full truncate font-semibold", event.status === "canceled" && "line-through")}>{heading}</span>
          {single && when && <span className="tabular-nums text-muted-foreground">{when}</span>}
        </span>
      </span>
      {when && !single && <span className="truncate pl-[18px] @max-[4rem]:pl-0 tabular-nums text-muted-foreground">{when}</span>}
      {detailLines > 0 && (
        <span
          className="flex flex-wrap content-start gap-x-2 overflow-hidden pl-[18px] @max-[4rem]:pl-0 text-muted-foreground"
          style={{ maxHeight: detailLines * BLOCK_LINE }}
        >
          {details.map((detail, i) => (
            <span key={i} className="max-w-full truncate">
              {detail}
            </span>
          ))}
        </span>
      )}
    </button>
  );
}

/** Legenda dos dois ícones. */
export function CalendarLegend({ className }: { className?: string }) {
  return (
    <ul className={cn("flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground", className)} aria-label="Legenda">
      <li className="flex items-center gap-1.5">
        <SourceIcon source="order" className="size-4" />
        Ordens de reparação
      </li>
      <li className="flex items-center gap-1.5">
        <SourceIcon source="manual" className="size-4" />
        Marcações
      </li>
    </ul>
  );
}

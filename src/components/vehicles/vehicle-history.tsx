"use client";

import { useEffect, useMemo, useState } from "react";
import { History } from "lucide-react";
import { useOrderStore } from "@/stores/order-store";
import { fetchOrderNotes } from "@/lib/repositories/order-notes";
import { formatEuro } from "@/lib/format";
import {
  ORDER_STATUS_LABEL,
  buildVehicleHistory,
  formatDay,
  formatDayTime,
} from "@/lib/vehicle-history";
import type { OrderNote } from "@/types";

const QTY = new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 2 });

type VehicleHistoryProps = {
  vehicleId: string;
  onOpenOrder?: (orderId: string) => void;
};

/** Tudo o que foi feito a esta viatura: ordens, peças e mão de obra, notas e registo de trabalho. */
export function VehicleHistory({ vehicleId, onOpenOrder }: VehicleHistoryProps) {
  const orders = useOrderStore((s) => s.orders);
  const vehicleOrderIds = useMemo(
    () => orders.filter((o) => o.vehicleId === vehicleId).map((o) => o.id),
    [orders, vehicleId],
  );
  const idsKey = vehicleOrderIds.join(",");
  const [notes, setNotes] = useState<OrderNote[]>([]);
  const [notesError, setNotesError] = useState(false);

  useEffect(() => {
    let active = true;
    const ids = idsKey ? idsKey.split(",") : [];
    fetchOrderNotes(ids)
      .then((rows) => {
        if (!active) return;
        setNotes(rows);
        setNotesError(false);
      })
      .catch(() => {
        if (active) setNotesError(true);
      });
    return () => {
      active = false;
    };
  }, [idsKey]);

  const entries = useMemo(
    () => buildVehicleHistory(orders, vehicleId, notes),
    [orders, vehicleId, notes],
  );

  return (
    <section className="grid gap-3" aria-labelledby={`hist-${vehicleId}`}>
      <div className="flex items-center gap-2">
        <History className="h-4 w-4 text-muted-foreground" aria-hidden />
        <h3 id={`hist-${vehicleId}`} className="text-sm font-semibold">
          Histórico
        </h3>
        <span className="text-xs text-muted-foreground">
          {entries.length} {entries.length === 1 ? "ordem" : "ordens"}
        </span>
      </div>

      {entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">Ainda não há ordens para esta viatura.</p>
      ) : (
        <ol className="grid gap-3">
          {entries.map(({ order, date, total, notes: log }) => (
            <li key={order.id} className="rounded-lg border border-border bg-card p-3">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <p className="text-sm font-semibold">
                  <time dateTime={date}>{formatDay(date)}</time>
                  <span className="ml-2 text-xs font-normal text-muted-foreground">
                    {ORDER_STATUS_LABEL[order.status]}
                  </span>
                </p>
                <p className="text-sm font-medium tabular-nums">{formatEuro(total)}</p>
              </div>
              {order.description && <p className="mt-1 text-sm">{order.description}</p>}
              {order.items.length > 0 && (
                <ul className="mt-1 text-xs text-muted-foreground">
                  {order.items.map((item, i) => (
                    <li key={i}>
                      {item.quantity !== 1 ? `${QTY.format(item.quantity)} × ` : ""}
                      {item.description || "Sem descrição"}
                    </li>
                  ))}
                </ul>
              )}
              {order.notes && (
                <p className="mt-2 text-xs">
                  <span className="text-muted-foreground">Nota: </span>
                  {order.notes}
                </p>
              )}
              {log.length > 0 && (
                <ol className="mt-2 grid gap-1.5 border-l-2 border-border pl-3">
                  {log.map((note) => (
                    <li key={note.id} className="text-xs">
                      <span className="font-medium">{note.authorName}</span>
                      <span className="text-muted-foreground">
                        {" · "}
                        <time dateTime={note.createdAt}>{formatDayTime(note.createdAt)}</time>
                      </span>
                      <p className="whitespace-pre-wrap text-sm">{note.body}</p>
                    </li>
                  ))}
                </ol>
              )}
              {onOpenOrder && (
                <button
                  type="button"
                  onClick={() => onOpenOrder(order.id)}
                  data-medir="viatura:abriu_ordem_do_historico"
                  className="mt-2 touch-manipulation text-sm font-medium text-primary underline underline-offset-4 pointer-coarse:-mb-2 pointer-coarse:mt-0 pointer-coarse:min-h-11"
                >
                  Abrir ordem
                </button>
              )}
            </li>
          ))}
        </ol>
      )}
      {notesError && (
        <p className="text-xs text-red-600 dark:text-red-400">
          Não foi possível carregar o registo de trabalho. As ordens aparecem na mesma.
        </p>
      )}
    </section>
  );
}

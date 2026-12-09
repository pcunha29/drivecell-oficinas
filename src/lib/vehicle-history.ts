import type { OrderNote, OrderStatus, ServiceOrder } from "@/types";

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  waiting: "Em espera",
  in_progress: "Em curso",
  done: "Concluída",
  delivered: "Entregue",
};

export type VehicleHistoryEntry = {
  order: ServiceOrder;
  /** Data que identifica a visita: entrega, senão entrada, senão criação. */
  date: string;
  total: number;
  notes: OrderNote[];
};

/** Data de referência de uma ordem no histórico. */
export function historyDate(order: ServiceOrder): string {
  return order.checkedOutAt ?? order.checkedInAt ?? order.createdAt;
}

export function orderItemsTotal(order: ServiceOrder): number {
  return order.items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);
}

/**
 * Tudo o que foi feito a uma viatura, da visita mais recente para a mais antiga,
 * com as notas do registo de trabalho de cada ordem (da mais antiga para a mais recente).
 */
export function buildVehicleHistory(
  orders: ServiceOrder[],
  vehicleId: string,
  notes: OrderNote[] = [],
): VehicleHistoryEntry[] {
  const byOrder = new Map<string, OrderNote[]>();
  for (const note of [...notes].sort((x, y) => x.createdAt.localeCompare(y.createdAt))) {
    const list = byOrder.get(note.orderId) ?? [];
    list.push(note);
    byOrder.set(note.orderId, list);
  }
  return orders
    .filter((o) => o.vehicleId === vehicleId)
    .map((order) => ({
      order,
      date: historyDate(order),
      total: orderItemsTotal(order),
      notes: byOrder.get(order.id) ?? [],
    }))
    .sort((x, y) => y.date.localeCompare(x.date));
}

/** "09/12/2026" no fuso de Lisboa. */
export function formatDay(iso: string): string {
  return new Intl.DateTimeFormat("pt-PT", {
    timeZone: "Europe/Lisbon",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(iso));
}

/** "09/12/2026, 14:30" no fuso de Lisboa. */
export function formatDayTime(iso: string): string {
  return new Intl.DateTimeFormat("pt-PT", {
    timeZone: "Europe/Lisbon",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

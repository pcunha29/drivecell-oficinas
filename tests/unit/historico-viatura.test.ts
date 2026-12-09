import { describe, expect, it } from "vitest";
import { buildVehicleHistory, formatDay, historyDate } from "@/lib/vehicle-history";
import type { OrderNote, ServiceOrder } from "@/types";

const order = (over: Partial<ServiceOrder>): ServiceOrder => ({
  id: "o",
  vehicleId: "v1",
  customerId: "c1",
  status: "delivered",
  description: "",
  notes: "",
  paid: false,
  items: [],
  createdAt: "2026-01-01T10:00:00Z",
  updatedAt: "2026-01-01T10:00:00Z",
  ...over,
});

const note = (over: Partial<OrderNote>): OrderNote => ({
  id: "n",
  orderId: "o",
  body: "x",
  authorId: null,
  authorName: "Rui",
  createdAt: "2026-01-01T10:00:00Z",
  ...over,
});

describe("histórico por viatura", () => {
  it("usa a entrega, senão a entrada, senão a criação", () => {
    expect(historyDate(order({ checkedOutAt: "2026-03-02T09:00:00Z", checkedInAt: "2026-03-01T09:00:00Z" }))).toBe("2026-03-02T09:00:00Z");
    expect(historyDate(order({ checkedInAt: "2026-03-01T09:00:00Z" }))).toBe("2026-03-01T09:00:00Z");
    expect(historyDate(order({}))).toBe("2026-01-01T10:00:00Z");
  });

  it("só mostra as ordens da viatura, da mais recente para a mais antiga, com o total", () => {
    const history = buildVehicleHistory(
      [
        order({ id: "antiga", createdAt: "2025-05-01T10:00:00Z", items: [{ description: "Óleo", quantity: 2, unitPrice: 10 }] }),
        order({ id: "outra", vehicleId: "v2" }),
        order({ id: "recente", checkedOutAt: "2026-06-01T10:00:00Z" }),
      ],
      "v1",
    );
    expect(history.map((e) => e.order.id)).toEqual(["recente", "antiga"]);
    expect(history[1].total).toBe(20);
  });

  it("junta o registo de trabalho a cada ordem, por ordem cronológica", () => {
    const [entry] = buildVehicleHistory(
      [order({ id: "o1" })],
      "v1",
      [
        note({ id: "b", orderId: "o1", createdAt: "2026-01-02T10:00:00Z" }),
        note({ id: "a", orderId: "o1", createdAt: "2026-01-01T12:00:00Z" }),
        note({ id: "z", orderId: "outra" }),
      ],
    );
    expect(entry.notes.map((n) => n.id)).toEqual(["a", "b"]);
  });

  it("formata o dia em Lisboa", () => {
    expect(formatDay("2026-12-31T23:30:00Z")).toBe("31/12/2026");
  });
});

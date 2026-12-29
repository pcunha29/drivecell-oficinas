import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Appointment } from "@/types";

const pending = new Map<string, { resolve: (rows: Appointment[]) => void; reject: (e: Error) => void }>();

vi.mock("@/lib/repositories/appointments", () => ({
  fetchAppointments: (from: string) =>
    new Promise<Appointment[]>((resolve, reject) => pending.set(from, { resolve, reject })),
}));

import { useAppointmentStore } from "@/stores/appointment-store";

const row = (day: string) => ({ id: day, day }) as Appointment;
const ids = () => useAppointmentStore.getState().appointments.map((a) => a.id);

describe("marcações: mudar de semana", () => {
  beforeEach(() => {
    pending.clear();
    useAppointmentStore.setState({ appointments: [], range: null, isLoading: false, error: null });
  });

  it("carrega a semana nova e deixa de estar «a carregar»", async () => {
    const { loadRange } = useAppointmentStore.getState();
    const first = loadRange("2027-01-04", "2027-01-10");
    pending.get("2027-01-04")!.resolve([row("2027-01-05")]);
    await first;
    const second = loadRange("2027-01-11", "2027-01-17");
    pending.get("2027-01-11")!.resolve([row("2027-01-12")]);
    await second;
    expect(ids()).toEqual(["2027-01-12"]);
    expect(useAppointmentStore.getState().isLoading).toBe(false);
  });

  it("ignora a resposta (ou o erro) atrasada da semana anterior", async () => {
    const { loadRange } = useAppointmentStore.getState();
    const slow = loadRange("2027-01-04", "2027-01-10");
    const failing = loadRange("2026-12-28", "2027-01-03");
    const latest = loadRange("2027-01-11", "2027-01-17");
    pending.get("2027-01-11")!.resolve([row("2027-01-12")]);
    await latest;
    pending.get("2027-01-04")!.resolve([row("2027-01-05")]);
    pending.get("2026-12-28")!.reject(new Error("rede"));
    await Promise.all([slow, failing]);
    expect(ids()).toEqual(["2027-01-12"]);
    expect(useAppointmentStore.getState().error).toBeNull();
  });
});

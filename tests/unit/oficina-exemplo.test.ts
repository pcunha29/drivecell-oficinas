import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { orderMargins, linesBelowCost, outstanding } from "@/lib/billing";
import { buildExampleData } from "@/lib/example/data";
import { isExamplePath } from "@/lib/example/mode";
import * as example from "@/lib/example/repository";
import { carsInWorkshop } from "@/lib/stay";

const track = vi.hoisted(() => vi.fn());
vi.mock("@vercel/analytics", () => ({ track }));

const browser = vi.hoisted(() => vi.fn());
vi.mock("@supabase/ssr", () => ({ createBrowserClient: browser }));

const NOW = new Date(2027, 0, 5, 11, 0); // terça-feira

/** Dias e horas incómodos: ano novo, fim de semana, madrugada, mudança da hora, 29 de fevereiro. */
const MOMENTS = [
  new Date(2026, 11, 29, 10, 0),
  new Date(2027, 0, 1, 0, 5),
  new Date(2027, 0, 2, 12, 0),
  new Date(2027, 0, 3, 23, 55),
  new Date(2027, 0, 4, 7, 30),
  new Date(2027, 2, 28, 3, 0),
  new Date(2027, 9, 31, 1, 30),
  new Date(2028, 1, 29, 18, 0),
];

const at = (iso: string) => new Date(iso).getTime();

describe("dados da oficina de exemplo", () => {
  it.each(MOMENTS)("fazem sentido em %s", (now) => {
    const { customers, vehicles, orders, notes, appointments } = buildExampleData(now);
    const ids = (rows: { id: string }[]) => new Set(rows.map((r) => r.id));
    expect(vehicles.every((v) => ids(customers).has(v.customerId))).toBe(true);
    expect(new Set(vehicles.map((v) => v.plate)).size).toBe(vehicles.length);

    for (const o of orders) {
      expect(vehicles.find((v) => v.id === o.vehicleId)?.customerId).toBe(o.customerId);
      expect(at(o.createdAt)).toBeLessThan(now.getTime());
      expect(Boolean(o.checkedInAt)).toBe(o.status !== "waiting");
      expect(Boolean(o.checkedOutAt)).toBe(o.status === "delivered");
      if (o.checkedOutAt) {
        expect(at(o.checkedOutAt)).toBeGreaterThan(at(o.checkedInAt!));
        expect(at(o.checkedOutAt)).toBeLessThanOrEqual(now.getTime());
      }
    }

    // Chegadas previstas: só as três ordens em espera, sempre no futuro e em dias úteis.
    const expected = orders.filter((o) => o.expectedOn);
    expect(expected.map((o) => o.status)).toEqual(["waiting", "waiting", "waiting"]);
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    for (const o of expected) {
      expect(o.expectedOn! > today).toBe(true);
      expect([0, 6]).not.toContain(new Date(`${o.expectedOn}T12:00`).getDay());
    }

    for (const n of notes) {
      const order = orders.find((o) => o.id === n.orderId)!;
      expect(at(n.createdAt)).toBeGreaterThanOrEqual(at(order.createdAt));
      expect(at(n.createdAt)).toBeLessThan(now.getTime());
    }

    // Marcações a começar na segunda desta semana, com qualquer dia de trabalho preenchido.
    const days = new Set(appointments.map((a) => a.day));
    expect(new Date(`${[...days].sort()[0]}T12:00`).getDay()).toBe(1);
    if (now.getDay() !== 0) expect(days.has(today)).toBe(true);
  });

  it("dão as contas da página inicial e os avisos que a app sabe mostrar", () => {
    const { orders } = buildExampleData(NOW);
    const [golf] = orderMargins(orders);
    expect(golf.total).toBeCloseTo(238.5, 2);
    expect(golf.cost).toBeCloseTo(137.95, 2);
    expect(golf.margin).toBeCloseTo(100.55, 2);
    expect(linesBelowCost(orders)).toHaveLength(1);
    expect(outstanding(orders)).toMatchObject({ total: 135, count: 1 });
    expect(carsInWorkshop(orders, NOW)).toMatchObject({ count: 5, stale: 1 });
  });

  it("são os mesmos carros, trabalhos e notas da oficina de demonstração", () => {
    const sql = ["20261008100000_entrada_saida", "20261104100000_marcacoes", "20261210120000_demo_notas_dia_seguinte"]
      .map((f) => readFileSync(`supabase/migrations/${f}.sql`, "utf8"))
      .join("\n");
    const { customers, vehicles, orders, notes } = buildExampleData(NOW);
    const texts = [
      ...customers.map((c) => c.name),
      ...vehicles.map((v) => v.plate),
      ...orders.map((o) => o.description),
      ...notes.map((n) => n.body),
    ];
    expect(texts.filter((text) => !sql.includes(`'${text}'`))).toEqual([]);
    // Só endereços que não são de ninguém.
    expect(customers.every((c) => c.email.endsWith("@exemplo.pt"))).toBe(true);
  });
});

describe("a oficina de exemplo porta-se como a base de dados", () => {
  beforeEach(() => {
    track.mockClear();
    example.resetExample(NOW);
  });

  const input = async () => {
    const [vehicle] = await example.fetchVehicles();
    return { customerId: vehicle.customerId, vehicleId: vehicle.id, description: "Teste", items: [] };
  };

  it("marca a entrada e a saída ao mudar de coluna, e limpa a saída se voltar atrás", async () => {
    const created = await example.saveOrder(null, { ...(await input()), status: "waiting" });
    expect(created).toMatchObject({ checkedInAt: null, checkedOutAt: null, paid: false });
    const started = await example.moveOrderStatus(created.id, "in_progress");
    expect(started.checkedInAt).toBeTruthy();
    const delivered = await example.moveOrderStatus(created.id, "delivered");
    expect(delivered.checkedInAt).toBe(started.checkedInAt);
    expect(delivered.checkedOutAt).toBeTruthy();
    expect((await example.moveOrderStatus(created.id, "done")).checkedOutAt).toBeNull();
  });

  it("mantém o que não vem na alteração, e null apaga uma data", async () => {
    const [order] = (await example.fetchOrders()).filter((o) => o.expectedTime);
    const paid = await example.saveOrder(order.id, { paid: true });
    expect(paid).toEqual({ ...order, paid: true, updatedAt: paid.updatedAt });
    const cleared = await example.saveOrder(order.id, { dates: { expectedOn: null, expectedTime: null } });
    expect(cleared).toMatchObject({ expectedOn: null, expectedTime: null, paid: true });
  });

  it("numera os clientes e não deixa repetir matrículas", async () => {
    const customer = await example.createCustomer({ name: "Novo", phone: "", email: "", notes: "" });
    expect(customer.slug).toBe("c-9");
    const car = { customerId: customer.id, plate: "AA-12-BC", make: "Seat", model: "Ibiza", year: 2010 };
    await expect(example.createVehicle(car)).rejects.toThrow("Já existe uma viatura com esta matrícula.");
    const vehicle = await example.createVehicle({ ...car, plate: "ZZ-99-ZZ" });
    await expect(example.updateVehicle(vehicle.id, { plate: "AA-12-BC" })).rejects.toThrow();
    await expect(example.updateVehicle(vehicle.id, { plate: "ZZ-99-ZZ", year: 2011 })).resolves.toMatchObject({ year: 2011 });
  });

  it("apaga em cascata: cliente, carros, ordens e notas", async () => {
    const [customer] = await example.fetchCustomers();
    const theirs = (await example.fetchOrders()).filter((o) => o.customerId === customer.id).map((o) => o.id);
    expect(await example.fetchOrderNotes(theirs)).not.toHaveLength(0);
    await example.deleteCustomer(customer.id);
    expect((await example.fetchVehicles()).some((v) => v.customerId === customer.id)).toBe(false);
    expect((await example.fetchOrders()).some((o) => theirs.includes(o.id))).toBe(false);
    expect(await example.fetchOrderNotes(theirs)).toHaveLength(0);
  });

  it("devolve cópias: mexer no resultado não altera os dados", async () => {
    const [order] = await example.fetchOrders();
    order.items.length = 0;
    order.description = "alterada";
    expect((await example.fetchOrderById(order.id))!.description).not.toBe("alterada");
  });

  it("conta uma só vez que alguém mexeu, sem dizer o que escreveu", async () => {
    await example.fetchOrders();
    expect(track).not.toHaveBeenCalled();
    await example.createCustomer({ name: "Maria Segredo", phone: "910 000 000", email: "", notes: "" });
    await example.addOrderNote("exemplo-ordem-1", "nota privada");
    expect(track).toHaveBeenCalledTimes(1);
    expect(track.mock.calls[0][0]).toBe("exemplo_usado");
    expect(JSON.stringify(track.mock.calls)).not.toMatch(/Segredo|910|privada/);
  });
});

describe("separação da base de dados a sério", () => {
  beforeEach(() => {
    browser.mockReset();
    browser.mockImplementation(() => {
      throw new Error("ligou-se à base de dados");
    });
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://localhost");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "teste");
    example.resetExample(NOW);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  const goTo = (pathname: string) => vi.stubGlobal("window", { location: { pathname } });

  it("reconhece só os endereços do exemplo", () => {
    expect(["/exemplo", "/exemplo/clientes/c-1"].every(isExamplePath)).toBe(true);
    expect(["/", "/app", "/app/exemplo", "/exemplos", "/exemplo-x"].some(isExamplePath)).toBe(false);
  });

  /** Todas as funções dos repositórios, com argumentos que servem no exemplo. */
  async function calls() {
    const appointments = await import("@/lib/repositories/appointments");
    const customers = await import("@/lib/repositories/customers");
    const notes = await import("@/lib/repositories/order-notes");
    const orders = await import("@/lib/repositories/orders");
    const session = await import("@/lib/repositories/session");
    const vehicles = await import("@/lib/repositories/vehicles");
    const { useWorkshopStore } = await import("@/stores/workshop-store");
    const seed = buildExampleData(NOW);
    const [customer] = seed.customers;
    const [vehicle] = seed.vehicles;
    const [order] = seed.orders;
    const [appointment] = seed.appointments;
    const all: Record<string, () => Promise<unknown>> = {
      fetchAppointments: () => appointments.fetchAppointments("2027-01-04", "2027-01-10"),
      createAppointment: () => appointments.createAppointment(appointment),
      updateAppointment: () => appointments.updateAppointment(appointment.id, appointment),
      deleteAppointment: () => appointments.deleteAppointment(appointment.id),
      fetchCustomers: () => customers.fetchCustomers(),
      createCustomer: () => customers.createCustomer(customer),
      updateCustomer: () => customers.updateCustomer(customer.id, { name: "Outro" }),
      fetchVehicles: () => vehicles.fetchVehicles(),
      createVehicle: () => vehicles.createVehicle({ ...vehicle, plate: "ZZ-00-ZZ" }),
      updateVehicle: () => vehicles.updateVehicle(vehicle.id, { year: 2000 }),
      fetchOrders: () => orders.fetchOrders(),
      fetchOrderById: () => orders.fetchOrderById(order.id),
      createOrder: () => orders.createOrder(order),
      updateOrder: () => orders.updateOrder(order.id, { paid: true }),
      moveOrderStatus: () => orders.moveOrderStatus(order.id, "done"),
      fetchOrderNotes: () => notes.fetchOrderNotes([order.id]),
      addOrderNote: () => notes.addOrderNote(order.id, "nota"),
      deleteOrderNote: () => notes.deleteOrderNote("exemplo-nota-1"),
      fetchCurrentUserId: () => session.fetchCurrentUserId(),
      deleteOrder: () => orders.deleteOrder(order.id),
      deleteVehicle: () => vehicles.deleteVehicle(vehicle.id),
      deleteCustomer: () => customers.deleteCustomer(customer.id),
      setTrackCosts: async () => {
        await useWorkshopStore.getState().load();
        await useWorkshopStore.getState().setTrackCosts(false);
      },
    };
    const exported = [appointments, customers, notes, orders, session, vehicles].flatMap((m) =>
      Object.entries(m).filter(([name, fn]) => typeof fn === "function" && !name.startsWith("map")).map(([name]) => name),
    );
    // Se aparecer uma função nova nos repositórios, tem de entrar nesta lista (e na oficina de exemplo).
    expect(Object.keys(all)).toEqual(expect.arrayContaining(exported));
    return all;
  }

  it("em /exemplo nenhuma leitura ou gravação abre a base de dados", async () => {
    goTo("/exemplo");
    for (const [name, call] of Object.entries(await calls())) {
      await expect(call(), name).resolves.not.toThrow();
    }
    expect(browser).not.toHaveBeenCalled();
    const { createClient } = await import("@/lib/supabase/client");
    expect(() => createClient()).toThrow("A oficina de exemplo não usa a base de dados.");
  });

  it("em /app tudo continua a ir à base de dados", async () => {
    goTo("/app");
    const { setTrackCosts, ...rest } = await calls();
    for (const [name, call] of Object.entries(rest)) {
      await expect(call(), name).rejects.toThrow("ligou-se à base de dados");
    }
    expect(setTrackCosts).toBeDefined();
    expect(browser).toHaveBeenCalledTimes(Object.keys(rest).length);
  });
});

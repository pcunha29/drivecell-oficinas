import { trackExampleUse } from "@/lib/analytics/events";
import {
  trackExampleMove,
  trackExampleNote,
  trackExampleOrderSave,
  trackExampleSave,
} from "@/lib/analytics/example";
import { customerSlugNumber } from "@/lib/customer-slug";
import type { OrderUpdate } from "@/lib/repositories/orders";
import type { Appointment, AppointmentInput, Customer, OrderNote, OrderStatus, ServiceOrder, Vehicle } from "@/types";
import { buildExampleData, type ExampleData } from "./data";
import { EXAMPLE_USER } from "./workshop";

/**
 * A "base de dados" da oficina de exemplo: vive na memória do separador e volta ao início ao recarregar.
 * Imita o que a base de dados a sério faz por si: apagar em cascata, numerar clientes, não repetir
 * matrículas e marcar a entrada e a saída dos carros.
 */
let data: ExampleData | null = null;
let sequence = 0;

const db = (): ExampleData => (data ??= buildExampleData());
const newId = (kind: string) => `${kind}-novo-${++sequence}`;

/** Cópias, para um ecrã nunca alterar a "base de dados" sem passar por aqui. */
const copy = <T>(value: T): T => structuredClone(value);

/** Chamado em todas as gravações: conta uma vez por visita que alguém mexeu mesmo no exemplo. */
let used = false;
function change(): ExampleData {
  if (!used) {
    used = true;
    trackExampleUse();
  }
  return db();
}

/** Volta aos dados iniciais (testes). */
export function resetExample(now?: Date) {
  data = now ? buildExampleData(now) : null;
  sequence = 0;
  used = false;
}

function findOrFail<T extends { id: string }>(rows: T[], id: string, message: string): T {
  const row = rows.find((r) => r.id === id);
  if (!row) throw new Error(message);
  return row;
}

// Clientes ------------------------------------------------------------------

export async function fetchCustomers(): Promise<Customer[]> {
  return copy(db().customers);
}

export async function createCustomer(input: Omit<Customer, "id" | "slug">): Promise<Customer> {
  const { customers } = change();
  const last = Math.max(0, ...customers.map((c) => customerSlugNumber(c.slug) ?? 0));
  const customer: Customer = { ...input, id: newId("cliente"), slug: `c-${last + 1}` };
  customers.push(customer);
  trackExampleSave("cliente", "criou");
  return copy(customer);
}

export async function updateCustomer(id: string, input: Partial<Omit<Customer, "id" | "slug">>): Promise<Customer> {
  const customer = findOrFail(change().customers, id, "Cliente não encontrado.");
  trackExampleSave("cliente", "guardou");
  return copy(Object.assign(customer, input));
}

export async function deleteCustomer(id: string): Promise<void> {
  const store = change();
  store.customers = store.customers.filter((c) => c.id !== id);
  for (const vehicle of store.vehicles.filter((v) => v.customerId === id)) removeVehicle(store, vehicle.id);
  removeOrders(store, (o) => o.customerId === id);
  for (const a of store.appointments) if (a.customerId === id) a.customerId = null;
  trackExampleSave("cliente", "eliminou");
}

// Viaturas ------------------------------------------------------------------

export async function fetchVehicles(): Promise<Vehicle[]> {
  return copy([...db().vehicles].sort((a, b) => a.plate.localeCompare(b.plate, "pt")));
}

function assertPlateIsFree(vehicles: Vehicle[], plate: string | undefined, exceptId?: string) {
  if (vehicles.some((v) => v.plate === plate && v.id !== exceptId)) {
    throw new Error("Já existe uma viatura com esta matrícula.");
  }
}

export async function createVehicle(input: Omit<Vehicle, "id">): Promise<Vehicle> {
  const { vehicles } = change();
  assertPlateIsFree(vehicles, input.plate);
  const vehicle: Vehicle = { ...input, id: newId("viatura") };
  vehicles.push(vehicle);
  trackExampleSave("viatura", "criou");
  return copy(vehicle);
}

export async function updateVehicle(id: string, input: Partial<Omit<Vehicle, "id">>): Promise<Vehicle> {
  const { vehicles } = change();
  assertPlateIsFree(vehicles, input.plate, id);
  const vehicle = findOrFail(vehicles, id, "Viatura não encontrada.");
  trackExampleSave("viatura", "guardou");
  return copy(Object.assign(vehicle, input));
}

function removeVehicle(store: ExampleData, id: string) {
  store.vehicles = store.vehicles.filter((v) => v.id !== id);
  removeOrders(store, (o) => o.vehicleId === id);
  for (const a of store.appointments) if (a.vehicleId === id) a.vehicleId = null;
}

export async function deleteVehicle(id: string): Promise<void> {
  removeVehicle(change(), id);
  trackExampleSave("viatura", "eliminou");
}

// Ordens --------------------------------------------------------------------

function removeOrders(store: ExampleData, matches: (order: ServiceOrder) => boolean) {
  const removed = new Set(store.orders.filter(matches).map((o) => o.id));
  store.orders = store.orders.filter((o) => !removed.has(o.id));
  store.notes = store.notes.filter((n) => !removed.has(n.orderId));
}

/** Como o trigger `service_orders_track_stay`: entrada ao começar o trabalho, saída só nas entregues. */
function trackStay(order: ServiceOrder, previousStatus: OrderStatus | null, now: string) {
  if (order.status !== previousStatus) {
    if (order.status !== "waiting") order.checkedInAt ??= now;
    if (order.status === "delivered" && !order.checkedOutAt) {
      order.checkedOutAt = order.checkedInAt && order.checkedInAt > now ? order.checkedInAt : now;
    }
  }
  if (order.status !== "delivered") order.checkedOutAt = null;
}

export async function fetchOrders(): Promise<ServiceOrder[]> {
  return copy([...db().orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
}

export async function fetchOrderById(id: string): Promise<ServiceOrder | undefined> {
  return copy(db().orders.find((o) => o.id === id));
}

/** Como a função SQL `save_order`: o que vier a faltar mantém o valor que tinha. */
function writeOrder(orderId: string | null, input: OrderUpdate) {
  const store = change();
  const now = new Date().toISOString();
  const previous = orderId ? findOrFail(store.orders, orderId, "Ordem não encontrada.") : null;
  const vehicleId = input.vehicleId ?? previous?.vehicleId ?? "";
  const customerId = input.customerId ?? previous?.customerId ?? "";
  findOrFail(store.customers, customerId, "Escolhe um cliente.");
  findOrFail(store.vehicles, vehicleId, "Escolhe uma viatura.");

  const { checkedInAt, checkedOutAt, expectedOn, expectedTime } = input.dates ?? {};
  const kept = <T>(value: T | null | undefined, before: T | null | undefined) =>
    (value === undefined ? before : value) || null;

  const order: ServiceOrder = {
    id: previous?.id ?? newId("ordem"),
    customerId,
    vehicleId,
    status: input.status ?? previous?.status ?? "waiting",
    description: input.description ?? previous?.description ?? "",
    notes: input.notes ?? previous?.notes ?? "",
    paid: input.paid ?? previous?.paid ?? false,
    items: copy(input.items ?? previous?.items ?? []),
    createdAt: previous?.createdAt ?? now,
    updatedAt: now,
    checkedInAt: kept(checkedInAt, previous?.checkedInAt),
    checkedOutAt: kept(checkedOutAt, previous?.checkedOutAt),
    expectedOn: kept(expectedOn, previous?.expectedOn),
    expectedTime: kept(expectedTime, previous?.expectedTime),
  };
  trackStay(order, previous?.status ?? null, now);

  store.orders = previous ? store.orders.map((o) => (o.id === order.id ? order : o)) : [order, ...store.orders];
  return { previous, order };
}

/** Guardar na janela da ordem. */
export async function saveOrder(orderId: string | null, input: OrderUpdate): Promise<ServiceOrder> {
  const { previous, order } = writeOrder(orderId, input);
  trackExampleOrderSave(previous, order);
  return copy(order);
}

/** Largar o carro noutra coluna do quadro. */
export async function moveOrderStatus(id: string, status: OrderStatus): Promise<ServiceOrder> {
  const { previous, order } = writeOrder(id, { status });
  if (previous) trackExampleMove(previous.status, status);
  return copy(order);
}

export async function deleteOrder(id: string): Promise<void> {
  removeOrders(change(), (o) => o.id === id);
  trackExampleSave("ordem", "eliminou");
}

// Registo de trabalho -------------------------------------------------------

export function currentUserId(): string {
  return EXAMPLE_USER.id;
}

export async function fetchOrderNotes(orderIds: string[]): Promise<OrderNote[]> {
  return copy(
    db()
      .notes.filter((n) => orderIds.includes(n.orderId))
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
  );
}

export async function addOrderNote(orderId: string, body: string): Promise<OrderNote> {
  const note: OrderNote = {
    id: newId("nota"),
    orderId,
    body: body.trim(),
    authorId: EXAMPLE_USER.id,
    authorName: EXAMPLE_USER.name,
    createdAt: new Date().toISOString(),
  };
  change().notes.push(note);
  trackExampleNote("adicionou_nota");
  return copy(note);
}

export async function deleteOrderNote(id: string): Promise<boolean> {
  const store = change();
  const before = store.notes.length;
  store.notes = store.notes.filter((n) => n.id !== id);
  trackExampleNote("apagou_nota");
  return store.notes.length < before;
}

// Marcações -----------------------------------------------------------------

/** Por dia e hora, com as sem hora primeiro. */
const byDayAndTime = (a: Appointment, b: Appointment) =>
  a.day.localeCompare(b.day) || (a.startTime ?? "").localeCompare(b.startTime ?? "");

export async function fetchAppointments(from: string, to: string): Promise<Appointment[]> {
  return copy(
    db()
      .appointments.filter((a) => a.day >= from && a.day <= to)
      .sort(byDayAndTime),
  );
}

const normalized = (input: AppointmentInput): AppointmentInput => ({
  ...input,
  endTime: input.startTime ? input.endTime : null,
});

export async function createAppointment(input: AppointmentInput): Promise<Appointment> {
  const appointment: Appointment = { ...normalized(input), id: newId("marcacao") };
  change().appointments.push(appointment);
  trackExampleSave("marcacao", "criou");
  return copy(appointment);
}

export async function updateAppointment(id: string, input: AppointmentInput): Promise<Appointment> {
  const appointment = findOrFail(change().appointments, id, "not_found");
  trackExampleSave("marcacao", "guardou");
  return copy(Object.assign(appointment, normalized(input)));
}

export async function deleteAppointment(id: string): Promise<void> {
  const store = change();
  store.appointments = store.appointments.filter((a) => a.id !== id);
  trackExampleSave("marcacao", "eliminou");
}

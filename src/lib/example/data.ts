import type { Appointment, Customer, OrderNote, OrderStatus, ServiceItem, ServiceOrder, Vehicle } from "@/types";

/**
 * Dados da oficina de exemplo. São os da oficina de demonstração (`seed_demo_data` e
 * `seed_demo_order_notes`, em supabase/migrations), para os carros serem os mesmos dos vídeos e da
 * página inicial. As datas andam com o dia da visita. Diferenças de propósito:
 * - horas de expediente e nada aberto ao domingo;
 * - chegadas previstas só em dias úteis;
 * - emails todos em exemplo.pt;
 * - marcações também à quinta e ao sábado, para nenhum dia de trabalho abrir vazio no telemóvel.
 */
export type ExampleData = {
  customers: Customer[];
  vehicles: Vehicle[];
  orders: ServiceOrder[];
  notes: OrderNote[];
  appointments: Appointment[];
};

type CustomerSeed = [name: string, phone: string, email: string, notes: string];
const CUSTOMERS: CustomerSeed[] = [
  ["Roberto Mendes", "915 678 901", "roberto.mendes@exemplo.pt", "Frota da empresa - 3 viaturas"],
  ["Ana Paula Silva", "912 345 678", "ana.silva@exemplo.pt", "Prefere contacto por WhatsApp"],
  ["Carlos Eduardo Santos", "913 456 789", "carlos.santos@exemplo.pt", ""],
  ["Marta Figueiredo", "961 222 333", "marta.figueiredo@exemplo.pt", "Vem sempre ao sábado de manhã"],
  ["Transportes Lemos, Lda", "253 111 222", "transportes.lemos@exemplo.pt", "Faturar à empresa - NIF na ficha"],
  ["João Carvalho", "934 555 666", "joao.carvalho@exemplo.pt", ""],
  ["Inês Rocha", "918 777 888", "ines.rocha@exemplo.pt", "Carro de substituição quando possível"],
  ["Rui Batista", "927 999 000", "rui.batista@exemplo.pt", ""],
];

/** O cliente é a posição (a partir de 1) em CUSTOMERS. */
type VehicleSeed = [customer: number, plate: string, make: string, model: string, year: number];
const VEHICLES: VehicleSeed[] = [
  [1, "AA-12-BC", "Volkswagen", "Golf", 2018],
  [1, "56-CD-78", "Ford", "Transit", 2020],
  [1, "90-EF-12", "Renault", "Clio", 2019],
  [2, "78-IJ-90", "Toyota", "Yaris", 2017],
  [3, "11-KL-22", "BMW", "320d", 2016],
  [4, "BG-45-TR", "Peugeot", "208", 2021],
  [5, "44-MN-55", "Mercedes-Benz", "Sprinter", 2019],
  [5, "66-OP-77", "Mercedes-Benz", "Vito", 2022],
  [6, "AX-03-QR", "Seat", "Leon", 2015],
  [7, "CZ-81-ST", "Renault", "Mégane", 2020],
  [8, "20-UV-31", "Fiat", "Punto", 2012],
];

/** A viatura é a posição (a partir de 1) em VEHICLES. */
type OrderSeed = [
  vehicle: number,
  status: OrderStatus,
  paid: boolean,
  daysAgo: number,
  description: string,
  notes: string,
  items: [description: string, quantity: number, unitPrice: number][],
];
const ORDERS: OrderSeed[] = [
  [1, "waiting", false, 0, "Troca de pastilhas e discos dianteiros", "Cliente deixa o carro às 9h",
    [["Pastilhas dianteiras", 1, 58], ["Discos dianteiros", 2, 64], ["Mão de obra", 1.5, 35]]],
  [4, "waiting", false, 1, "Revisão completa do sistema de travões", "",
    [["Revisão travões", 1, 45], ["Líquido de travões DOT4", 1, 14]]],
  [10, "waiting", false, 1, "Ruído na suspensão dianteira", "Verificar casquilhos", [["Diagnóstico", 1, 30]]],
  [2, "in_progress", false, 2, "Pastilhas traseiras", "Peças encomendadas - chegam hoje",
    [["Pastilhas traseiras", 1, 72], ["Mão de obra", 1, 35]]],
  [5, "in_progress", false, 3, "Desgaste irregular - verificar pinças", "",
    [["Diagnóstico pinças", 1, 30], ["Kit reparação pinça", 1, 48], ["Mão de obra", 2, 35]]],
  [7, "in_progress", false, 2, "Revisão dos 60 000 km", "",
    [["Óleo 5W30 (litro)", 6, 9.5], ["Filtro de óleo", 1, 14], ["Filtro de ar", 1, 22], ["Mão de obra", 1.5, 35]]],
  [3, "done", false, 4, "Substituição de discos dianteiros", "Avisar cliente por telefone",
    [["Discos dianteiros", 2, 71], ["Mão de obra", 1.5, 35]]],
  [9, "done", true, 5, "Mudança de óleo e filtros", "",
    [["Óleo 5W40 (litro)", 5, 8.5], ["Filtro de óleo", 1, 12], ["Mão de obra", 0.5, 35]]],
  [6, "delivered", true, 6, "Purga e troca de líquido de travões", "",
    [["Líquido de travões DOT4", 2, 14], ["Purga do sistema", 1, 40]]],
  [8, "delivered", false, 8, "Pastilhas e sensores de desgaste", "Faturar no fim do mês",
    [["Pastilhas dianteiras", 1, 64], ["Sensores de desgaste", 2, 18], ["Mão de obra", 1, 35]]],
  [11, "delivered", true, 12, "Inspeção pré-IPO", "", [["Inspeção pré-IPO", 1, 35]]],
  [1, "delivered", true, 20, "Mudança de óleo e filtros", "",
    [["Óleo 5W30 (litro)", 5, 9.5], ["Filtro de óleo", 1, 14], ["Mão de obra", 0.5, 35]]],
  [4, "delivered", true, 34, "Pastilhas dianteiras", "", [["Pastilhas dianteiras", 1, 52], ["Mão de obra", 1, 35]]],
  [7, "delivered", true, 41, "Discos e pastilhas dianteiros", "",
    [["Discos dianteiros", 2, 88], ["Pastilhas dianteiras", 1, 79], ["Mão de obra", 2, 35]]],
  [2, "delivered", true, 55, "Revisão geral", "", [["Revisão geral", 1, 180], ["Filtros", 1, 46]]],
  [10, "delivered", true, 63, "Substituição de amortecedores traseiros", "",
    [["Amortecedores traseiros", 2, 95], ["Mão de obra", 2.5, 35]]],
  [5, "delivered", true, 78, "Pinça traseira direita", "",
    [["Pinça traseira recondicionada", 1, 120], ["Mão de obra", 1.5, 35]]],
  [8, "delivered", true, 92, "Revisão dos 40 000 km", "", [["Revisão 40 000 km", 1, 210]]],
  [6, "delivered", true, 104, "Pastilhas dianteiras", "", [["Pastilhas dianteiras", 1, 49], ["Mão de obra", 1, 35]]],
  [3, "delivered", true, 121, "Líquido de travões e escovas", "",
    [["Líquido de travões DOT4", 1, 14], ["Escovas", 2, 16], ["Mão de obra", 0.5, 35]]],
  [9, "delivered", true, 139, "Embraiagem", "", [["Kit embraiagem", 1, 285], ["Mão de obra", 5, 35]]],
  [11, "delivered", true, 150, "Mudança de óleo e filtros", "",
    [["Óleo 5W40 (litro)", 4, 8.5], ["Filtro de óleo", 1, 11], ["Mão de obra", 0.5, 35]]],
];

/** A peça vendida abaixo do custo, de propósito: mostra o aviso na Faturação. */
const BELOW_COST = { order: 19, description: "Pastilhas dianteiras" };

type NoteSeed = [plate: string, order: string, daysAfter: number, time: string, author: string, body: string];
const NOTES: NoteSeed[] = [
  ["AA-12-BC", "Troca de pastilhas e discos dianteiros", 0, "09:15", "Manuel Ferreira",
    "Cliente diz que o carro puxa para a direita ao travar. Ver também a pinça desse lado."],
  ["56-CD-78", "Pastilhas traseiras", 0, "10:30", "Rui Costa",
    "Pastilhas traseiras no limite. Encomendadas ao fornecedor, chegam amanhã de manhã."],
  ["56-CD-78", "Pastilhas traseiras", 0, "16:45", "Manuel Ferreira",
    "Cliente avisado por telefone. Pode ficar com a carrinha até sexta."],
  ["11-KL-22", "Desgaste irregular - verificar pinças", 0, "11:20", "Tiago Ferreira",
    "Pinça dianteira esquerda presa. Desmontei e limpei, mas o êmbolo tem ferrugem."],
  ["11-KL-22", "Desgaste irregular - verificar pinças", 1, "15:10", "Tiago Ferreira",
    "Kit de reparação montado. Falta purgar os travões e fazer o teste de estrada."],
  ["44-MN-55", "Revisão dos 60 000 km", 0, "10:05", "Rui Costa",
    "Óleo e filtros trocados. Correia de acessórios com fissuras: falar com o cliente antes de trocar."],
  ["44-MN-55", "Revisão dos 60 000 km", 0, "14:40", "Manuel Ferreira",
    "Transportes Lemos autorizou a troca da correia por email. Encomendada, chega amanhã."],
  ["90-EF-12", "Substituição de discos dianteiros", 0, "12:15", "Rui Costa",
    "Discos trocados e teste de estrada feito. Carro pronto."],
  ["90-EF-12", "Substituição de discos dianteiros", 0, "17:30", "Manuel Ferreira",
    "Liguei duas vezes ao cliente e não atendeu. Deixei mensagem."],
  ["66-OP-77", "Pastilhas e sensores de desgaste", 0, "11:00", "Tiago Ferreira",
    "Sensor do lado direito estava partido. Trocados os dois."],
  ["44-MN-55", "Discos e pastilhas dianteiros", 0, "15:20", "Rui Costa",
    "Discos abaixo da espessura mínima, trocados com as pastilhas. Pneus da frente a 3 mm: aconselhar troca na próxima revisão."],
];

/** Dia a partir da segunda-feira desta semana. */
type AppointmentSeed = [
  day: number,
  start: string | null,
  end: string | null,
  service: string,
  customer: string,
  phone: string,
  plate: string,
  status: Appointment["status"],
];
const APPOINTMENTS: AppointmentSeed[] = [
  [0, "09:00", null, "Revisão", "João Carvalho", "934 555 666", "AX-03-QR", "scheduled"],
  [0, "14:00", "17:00", "Lavagem completa", "Transportes Lemos, Lda", "253 111 222", "44-MN-55", "scheduled"],
  [1, "10:30", null, "Diagnóstico", "Sofia Lopes", "936 444 120", "", "scheduled"],
  [1, "16:00", null, "Mudança de óleo", "Paulo Antunes", "912 000 431", "", "scheduled"],
  [2, null, null, "Inspeção (IPO)", "João Carvalho", "934 555 666", "AX-03-QR", "scheduled"],
  [2, "09:00", "10:00", "Troca de pneus", "Rui Batista", "927 999 000", "20-UV-31", "scheduled"],
  [3, "11:00", null, "Revisão", "Sofia Lopes", "936 444 120", "", "canceled"],
  [3, "15:30", null, "Bateria nova", "Rui Batista", "927 999 000", "20-UV-31", "scheduled"],
  [4, "08:30", "12:30", "Lavagem e polimento", "Inês Rocha", "918 777 888", "CZ-81-ST", "scheduled"],
  [5, "10:00", null, "Revisão", "Marta Figueiredo", "961 222 333", "BG-45-TR", "scheduled"],
  [7, "09:30", null, "Pastilhas dianteiras", "Ana Paula Silva", "912 345 678", "78-IJ-90", "scheduled"],
  [8, null, null, "Ar condicionado", "Carlos Eduardo Santos", "913 456 789", "11-KL-22", "scheduled"],
  [9, "15:00", "16:30", "Lavagem completa", "Roberto Mendes", "915 678 901", "AA-12-BC", "scheduled"],
];

const MINUTE = 60_000;

function atTime(base: Date, dayOffset: number, hours: number, minutes = 0): Date {
  return new Date(base.getFullYear(), base.getMonth(), base.getDate() + dayOffset, hours, minutes);
}

function dayKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** O n-ésimo dia útil depois de `from`. */
function workday(from: Date, n: number): Date {
  let day = from;
  for (let left = n; left > 0; ) {
    day = atTime(day, 1, 12);
    if (day.getDay() !== 0 && day.getDay() !== 6) left -= 1;
  }
  return day;
}

/** Custo de uma linha: peças a 55-65 % do preço, mão de obra e serviços a 38-46 %. `position` conta todas as linhas, a partir de 1. */
function unitCost(description: string, unitPrice: number, position: number): number {
  const step = position % 3;
  const percent = /mão de obra|diagn|inspe|revis|purga/i.test(description) ? 38 + step * 4 : 55 + step * 5;
  return Math.round(unitPrice * percent) / 100;
}

function buildOrders(now: Date, vehicles: Vehicle[]): ServiceOrder[] {
  const arrivals = [
    { expectedOn: dayKey(workday(now, 1)), expectedTime: "09:00" },
    { expectedOn: dayKey(workday(now, 2)), expectedTime: "14:30" },
    { expectedOn: dayKey(workday(now, 3)), expectedTime: null },
  ];
  let position = 0;

  return ORDERS.map(([vehicle, status, paid, daysAgo, description, notes, lines], index) => {
    const number = index + 1;
    const items: ServiceItem[] = lines.map(([line, quantity, unitPrice]) => {
      position += 1;
      const belowCost = number === BELOW_COST.order && line === BELOW_COST.description;
      return {
        description: line,
        quantity,
        unitPrice,
        unitCost: belowCost ? Math.round(unitPrice * 108) / 100 : unitCost(line, unitPrice, position),
      };
    });

    // Ao domingo a oficina está fechada: a ordem passa para sábado.
    let created = atTime(now, -daysAgo, 9 + (number % 5), (number * 10) % 60);
    if (created.getDay() === 0) created = atTime(created, -1, created.getHours(), created.getMinutes());
    // As de hoje nunca ficam no futuro.
    created = new Date(Math.min(created.getTime(), now.getTime() - 5 * MINUTE));

    // A 7.ª está pronta mas à espera de levantamento há mais de uma semana: mostra o aviso no quadro.
    const checkedIn =
      status === "waiting" ? null : number === 7 ? atTime(created, -5, 9, 30) : new Date(created.getTime() - 15 * MINUTE);
    let checkedOut: Date | null = null;
    if (status === "delivered") {
      checkedOut = atTime(created, 1 + (number % 4), 17, (number * 5) % 60);
      if (checkedOut.getDay() === 0) checkedOut = atTime(checkedOut, 1, 10);
      if (checkedOut > now) checkedOut = now;
    }

    const car = vehicles[vehicle - 1];
    const arrival = status === "waiting" ? arrivals.shift() : undefined;
    return {
      id: `exemplo-ordem-${number}`,
      customerId: car.customerId,
      vehicleId: car.id,
      status,
      description,
      notes,
      paid,
      items,
      createdAt: created.toISOString(),
      updatedAt: (checkedOut ?? created).toISOString(),
      checkedInAt: checkedIn?.toISOString() ?? null,
      checkedOutAt: checkedOut?.toISOString() ?? null,
      expectedOn: arrival?.expectedOn ?? null,
      expectedTime: arrival?.expectedTime ?? null,
    };
  });
}

function buildNotes(now: Date, orders: ServiceOrder[], vehicles: Vehicle[]): OrderNote[] {
  return NOTES.map(([plate, description, daysAfter, time, author, body], index) => {
    const vehicle = vehicles.find((v) => v.plate === plate)!;
    const order = orders.find((o) => o.vehicleId === vehicle.id && o.description === description)!;
    const opened = new Date(order.createdAt);
    const [hours, minutes] = time.split(":").map(Number);
    // Antes de a ordem abrir não há notas: nesse caso ficam 20 minutos depois.
    const at = Math.max(atTime(opened, daysAfter, hours, minutes).getTime(), opened.getTime() + (20 + index) * MINUTE);
    return {
      id: `exemplo-nota-${index + 1}`,
      orderId: order.id,
      body,
      authorId: null,
      authorName: author,
      createdAt: new Date(Math.min(at, now.getTime() - MINUTE)).toISOString(),
    };
  });
}

export function buildExampleData(now: Date = new Date()): ExampleData {
  const customers = CUSTOMERS.map(([name, phone, email, notes], i) => ({
    id: `exemplo-cliente-${i + 1}`,
    slug: `c-${i + 1}`,
    name,
    phone,
    email,
    notes,
  }));
  const vehicles = VEHICLES.map(([customer, plate, make, model, year], i) => ({
    id: `exemplo-viatura-${i + 1}`,
    customerId: customers[customer - 1].id,
    plate,
    make,
    model,
    year,
  }));
  const orders = buildOrders(now, vehicles);
  const monday = atTime(now, -((now.getDay() + 6) % 7), 12);
  const appointments = APPOINTMENTS.map(
    ([day, startTime, endTime, serviceType, customerName, phone, plate, status], i): Appointment => ({
      id: `exemplo-marcacao-${i + 1}`,
      serviceType,
      customerName,
      phone,
      plate,
      customerId: null,
      vehicleId: null,
      day: dayKey(atTime(monday, day, 12)),
      startTime,
      endTime,
      status,
      notes: "",
    }),
  );
  return { customers, vehicles, orders, notes: buildNotes(now, orders, vehicles), appointments };
}

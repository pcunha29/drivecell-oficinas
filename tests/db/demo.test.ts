import { describe, expect, it } from "vitest";
import {
  admin,
  count,
  createUser,
  createWorkshop,
  customerWithVehicle,
  ownerWithWorkshop,
  pgError,
  service,
  sql,
  user,
} from "./helpers";

async function summary(workshopId: string) {
  const [row] = await sql<{
    customers: number;
    vehicles: number;
    orders: number;
    items: number;
    items_without_cost: number;
    below_cost: number;
    slugs: string[];
    customer_seq: number;
    track_costs: boolean;
  }>(
    admin,
    `select
       (select count(*)::int from public.customers where workshop_id = w.id) as customers,
       (select count(*)::int from public.vehicles where workshop_id = w.id) as vehicles,
       (select count(*)::int from public.service_orders where workshop_id = w.id) as orders,
       (select count(*)::int from public.service_order_items where workshop_id = w.id) as items,
       (select count(*)::int from public.service_order_items where workshop_id = w.id and unit_cost is null) as items_without_cost,
       (select count(*)::int from public.service_order_items where workshop_id = w.id and unit_price < unit_cost) as below_cost,
       (select array_agg(slug order by slug) from public.customers where workshop_id = w.id) as slugs,
       w.customer_seq,
       w.track_costs
     from public.workshops w where w.id = $1`,
    [workshopId],
  );
  return row;
}

const SLUGS = ["c-1", "c-2", "c-3", "c-4", "c-5", "c-6", "c-7", "c-8"];

describe("oficina de demonstração", () => {
  it("é criada já com dados realistas e custos em todas as linhas", async () => {
    const ownerId = await createUser();
    const workshopId = await createWorkshop(ownerId, { isDemo: true, status: "active" });

    const s = await summary(workshopId);
    expect(s).toMatchObject({ customers: 8, vehicles: 11, orders: 22, items_without_cost: 0, below_cost: 1, customer_seq: 8, track_costs: true });
    expect(s.items).toBeGreaterThan(40);
    expect(s.slugs).toEqual(SLUGS);

    // Há ordens em todos os estados do quadro, e entregues por cobrar.
    const statuses = await sql<{ status: string }>(
      admin,
      "select distinct status from public.service_orders where workshop_id = $1 order by status",
      [workshopId],
    );
    expect(statuses.map((r) => r.status)).toEqual(["delivered", "done", "in_progress", "waiting"]);
    expect(await count("public.service_orders", "workshop_id = $1 and status = 'delivered' and not paid", [workshopId])).toBeGreaterThan(0);
  });

  it("repor a demo apaga o que foi mexido e volta ao estado inicial", async () => {
    const ownerId = await createUser();
    const workshopId = await createWorkshop(ownerId, { isDemo: true, status: "active" });
    const before = await summary(workshopId);

    // Alguém experimenta a demo: cria e apaga coisas.
    const owner = user(ownerId);
    await customerWithVehicle(owner, "DE-MO-01");
    await sql(owner, "delete from public.service_orders where id = (select id from public.service_orders limit 1)");
    expect((await summary(workshopId)).customers).toBe(9);

    await sql(service, "select public.seed_demo_data($1)", [workshopId]);
    expect(await summary(workshopId)).toEqual(before);
  });

  it("repor a demo de uma oficina não toca nas outras", async () => {
    const other = await ownerWithWorkshop();
    const otherData = await customerWithVehicle(other.owner, "NA-OM-EX");

    const demoOwner = await createUser();
    const demoId = await createWorkshop(demoOwner, { isDemo: true, status: "active" });
    await sql(service, "select public.seed_demo_data($1)", [demoId]);

    expect(await count("public.customers", "workshop_id = $1", [other.workshopId])).toBe(1);
    expect(await count("public.vehicles", "id = $1", [otherData.vehicleId])).toBe(1);
  });

  it("numa oficina normal, carregar exemplos não liga o registo de custos", async () => {
    const ws = await ownerWithWorkshop();
    await sql(service, "select public.seed_demo_data($1)", [ws.workshopId]);
    expect((await summary(ws.workshopId)).track_costs).toBe(false);
  });

  it("só o servidor (service role) pode repor dados", async () => {
    const ws = await ownerWithWorkshop();
    expect((await pgError(sql(ws.owner, "select public.seed_demo_data($1)", [ws.workshopId]))).code).toBe("42501");
  });

  it("o dono pode carregar exemplos numa oficina vazia, uma vez", async () => {
    const ws = await ownerWithWorkshop();
    await sql(ws.owner, "select public.load_demo_data()");
    expect((await summary(ws.workshopId)).customers).toBe(8);

    const again = await pgError(sql(ws.owner, "select public.load_demo_data()"));
    expect(again.message).toContain("workshop_not_empty");
  });

  it("traz notas de exemplo no registo de trabalho, com autores e datas do exemplo", async () => {
    const ownerId = await createUser();
    const workshopId = await createWorkshop(ownerId, { isDemo: true, status: "active" });

    const notes = await sql<{ author_id: string | null; author_name: string; late: boolean; before_order: boolean }>(
      admin,
      `select n.author_id, n.author_name,
              n.created_at > now() as late,
              n.created_at < o.created_at as before_order
         from public.order_notes n
         join public.service_orders o on o.id = n.order_id and o.workshop_id = n.workshop_id
        where n.workshop_id = $1`,
      [workshopId],
    );
    expect(notes).toHaveLength(11);
    expect(new Set(notes.map((n) => n.author_name))).toEqual(new Set(["Manuel Ferreira", "Rui Costa", "Tiago Ferreira"]));
    expect(notes.every((n) => n.author_id === null && !n.late && !n.before_order)).toBe(true);

    // Repor outra vez não duplica.
    await sql(service, "select public.seed_demo_data($1)", [workshopId]);
    expect(await count("public.order_notes", "workshop_id = $1", [workshopId])).toBe(11);
  });

  it("as notas de exemplo ficam em horas de expediente, mesmo com a demo reposta à noite", async () => {
    const ownerId = await createUser();
    const workshopId = await createWorkshop(ownerId, { isDemo: true, status: "active" });
    // Como na Ferreira & Filhos: as entregues abertas à meia-noite e as outras às 22:30
    // (hora de Lisboa), há uns dias.
    await sql(
      admin,
      `update public.service_orders
          set created_at = (((now() at time zone 'Europe/Lisbon')::date - 10)
                            + case when status = 'delivered' then time '00:00' else time '22:30' end)
                           at time zone 'Europe/Lisbon'
        where workshop_id = $1`,
      [workshopId],
    );
    await sql(service, "select public.seed_demo_order_notes($1)", [workshopId]);

    const hours = await sql<{ h: number }>(
      admin,
      `select extract(hour from created_at at time zone 'Europe/Lisbon')::int as h
         from public.order_notes where workshop_id = $1`,
      [workshopId],
    );
    expect(hours).toHaveLength(11);
    expect(hours.every(({ h }) => h >= 9 && h <= 18)).toBe(true);

    // Nenhuma nota antes da sua ordem, e nunca duas notas da mesma ordem à mesma hora.
    expect(
      await count(
        "public.order_notes n join public.service_orders o on o.id = n.order_id",
        "n.workshop_id = $1 and n.created_at < o.created_at",
        [workshopId],
      ),
    ).toBe(0);
    const [{ repeated }] = await sql<{ repeated: number }>(
      admin,
      `select count(*)::int as repeated from (
         select order_id, created_at from public.order_notes where workshop_id = $1
          group by 1, 2 having count(*) > 1) d`,
      [workshopId],
    );
    expect(repeated).toBe(0);
  });

  it("as notas de exemplo não ficam em nome de quem carrega os exemplos", async () => {
    const ws = await ownerWithWorkshop();
    await sql(ws.owner, "select public.load_demo_data()");
    expect(await count("public.order_notes", "workshop_id = $1", [ws.workshopId])).toBe(11);
    expect(await count("public.order_notes", "workshop_id = $1 and author_id is not null", [ws.workshopId])).toBe(0);
  });

  it("só o servidor pode escrever as notas de exemplo", async () => {
    const ws = await ownerWithWorkshop();
    expect((await pgError(sql(ws.owner, "select public.seed_demo_order_notes($1)", [ws.workshopId]))).code).toBe("42501");
  });

  it("uma oficina só de leitura não pode carregar exemplos", async () => {
    const ws = await ownerWithWorkshop({ status: "trialing", trialDays: -1 });
    const err = await pgError(sql(ws.owner, "select public.load_demo_data()"));
    expect(err.message).toContain("not_allowed");
  });
});

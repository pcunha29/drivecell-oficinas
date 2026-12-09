import { beforeAll, describe, expect, it } from "vitest";
import {
  addMember,
  admin,
  anon,
  count,
  createUser,
  customerWithVehicle,
  exec,
  ownerWithWorkshop,
  pgError,
  saveOrder,
  sql,
  user,
} from "./helpers";

type NoteRow = {
  id: string;
  workshop_id: string;
  order_id: string;
  body: string;
  author_id: string | null;
  author_name: string;
  created_at: string;
};

const INSERT = "insert into public.order_notes (order_id, body) values ($1, $2) returning *";

describe("registo de trabalho (notas por ordem)", () => {
  let a: Awaited<ReturnType<typeof ownerWithWorkshop>>;
  let b: Awaited<ReturnType<typeof ownerWithWorkshop>>;
  let orderA: string;
  let orderB: string;
  let mechanicId: string;

  beforeAll(async () => {
    a = await ownerWithWorkshop({ name: "Oficina A" });
    b = await ownerWithWorkshop({ name: "Oficina B" });
    const aData = await customerWithVehicle(a.owner, "NA-11-AA");
    const bData = await customerWithVehicle(b.owner, "NB-22-BB");
    orderA = await saveOrder(a.owner, { customerId: aData.customerId, vehicleId: aData.vehicleId, description: "Travões" });
    orderB = await saveOrder(b.owner, { customerId: bData.customerId, vehicleId: bData.vehicleId, description: "Óleo" });
    mechanicId = await createUser({ full_name: "Rui Mecânico" });
    await addMember(a.workshopId, mechanicId, "member");
  });

  it("grava a nota com oficina, autor, nome e data do servidor", async () => {
    const [note] = await sql<NoteRow>(user(mechanicId), INSERT, [orderA, "Pastilhas trocadas, discos no limite."]);
    expect(note).toMatchObject({ workshop_id: a.workshopId, order_id: orderA, author_id: mechanicId, author_name: "Rui Mecânico" });
  });

  it("sem nome no perfil, usa o início do email", async () => {
    const [note] = await sql<NoteRow>(a.owner, INSERT, [orderA, "Cliente avisado."]);
    expect(note.author_name).toBe(`teste-${a.ownerId}`);
  });

  it("não deixa escrever em nome de outra pessoa nem com outra data", async () => {
    const [note] = await sql<NoteRow>(
      user(mechanicId),
      "insert into public.order_notes (order_id, body, author_id, author_name, created_at) values ($1, 'x', $2, 'Outro', '2020-01-01') returning *",
      [orderA, a.ownerId],
    );
    expect(note.author_id).toBe(mechanicId);
    expect(note.author_name).toBe("Rui Mecânico");
    expect(new Date(note.created_at).getFullYear()).toBeGreaterThan(2020);
  });

  it("uma nota não se edita", async () => {
    const [note] = await sql<NoteRow>(a.owner, INSERT, [orderA, "Original"]);
    const err = await pgError(sql(a.owner, "update public.order_notes set body = 'Mudado' where id = $1", [note.id]));
    expect(err.code).toBe("42501");
  });

  it("cada oficina só vê as suas notas e não escreve nas ordens das outras", async () => {
    const [theirs] = await sql<NoteRow>(b.owner, INSERT, [orderB, "Só da B"]);
    const seen = (await sql<{ id: string }>(a.owner, "select id from public.order_notes")).map((r) => r.id);
    expect(seen).not.toContain(theirs.id);
    const err = await pgError(sql(a.owner, INSERT, [orderB, "Intruso"]));
    expect(err.code).not.toBe("");
    expect(await count("public.order_notes", "body = 'Intruso'")).toBe(0);
  });

  it("quem escreveu apaga a sua; o mecânico não apaga a do dono; o dono apaga qualquer uma", async () => {
    const [own] = await sql<NoteRow>(user(mechanicId), INSERT, [orderA, "Do mecânico"]);
    const [owners] = await sql<NoteRow>(a.owner, INSERT, [orderA, "Do dono"]);
    expect(await exec(user(mechanicId), "delete from public.order_notes where id = $1", [owners.id])).toBe(0);
    expect(await exec(user(mechanicId), "delete from public.order_notes where id = $1", [own.id])).toBe(1);
    const [again] = await sql<NoteRow>(user(mechanicId), INSERT, [orderA, "Outra do mecânico"]);
    expect(await exec(a.owner, "delete from public.order_notes where id = $1", [again.id])).toBe(1);
  });

  it("valida o texto e apaga as notas com a ordem", async () => {
    expect((await pgError(sql(a.owner, INSERT, [orderA, "   "]))).code).toBe("23514");
    const data = await customerWithVehicle(a.owner, "NC-33-CC");
    const order = await saveOrder(a.owner, { customerId: data.customerId, vehicleId: data.vehicleId });
    await sql(a.owner, INSERT, [order, "Vai desaparecer"]);
    await exec(admin, "delete from public.service_orders where id = $1", [order]);
    expect(await count("public.order_notes", "order_id = $1", [order])).toBe(0);
  });

  it("visitantes sem sessão não leem nem escrevem", async () => {
    expect((await pgError(sql(anon, "select * from public.order_notes"))).code).toBe("42501");
    expect((await pgError(sql(anon, INSERT, [orderA, "x"]))).code).toBe("42501");
  });
});

import { beforeEach, describe, expect, it } from "vitest";
import { admin, anon, count, createUser, pgError, service, sql, user, type Actor } from "./helpers";

const PHONE = "+351912345678";

async function ask(actor: Actor, values: Partial<Record<"oficina" | "canal" | "contacto", string>> = {}) {
  const { oficina = "Auto Teste", canal = "whatsapp", contacto = PHONE } = values;
  const [row] = await sql<{ result: string }>(
    actor,
    "select public.registar_pedido_contacto($1, $2, $3, 'precos', 'instagram', 'site-novo') as result",
    [oficina, canal, contacto],
  );
  return row.result;
}

describe("pedidos dos dias grátis (pedidos_contacto)", () => {
  beforeEach(() => sql(admin, "delete from public.pedidos_contacto"));

  it("o servidor guarda o pedido com tudo o que é preciso", async () => {
    expect(await ask(service)).toBe("novo");
    const [row] = await sql(service, "select * from public.pedidos_contacto");
    expect(row).toMatchObject({
      oficina: "Auto Teste",
      canal: "whatsapp",
      contacto: PHONE,
      origem: "precos",
      fonte: "instagram",
      campanha: "site-novo",
      contacted_at: null,
    });
    expect(row.created_at).toBeInstanceOf(Date);
  });

  it("ninguém de fora lê, escreve ou chama as funções", async () => {
    for (const actor of [anon, user(await createUser())]) {
      for (const query of [
        "select * from public.pedidos_contacto",
        `insert into public.pedidos_contacto (oficina, canal, contacto, origem) values ('x', 'chamada', '${PHONE}', 'precos')`,
        "update public.pedidos_contacto set contacted_at = now()",
        "delete from public.pedidos_contacto",
        "select public.apagar_pedidos_contacto_antigos()",
      ]) {
        expect((await pgError(sql(actor, query))).code, query).toBe("42501");
      }
      expect((await pgError(ask(actor))).code).toBe("42501");
    }
  });

  it("o mesmo contacto em 24 horas fica num só pedido, com a escolha mais recente", async () => {
    await ask(service);
    expect(await ask(service, { oficina: "Auto Teste, Lda", canal: "chamada" })).toBe("repetido");
    expect(await sql(service, "select oficina, canal from public.pedidos_contacto")).toEqual([
      { oficina: "Auto Teste, Lda", canal: "chamada" },
    ]);
  });

  it("depois de contactado, ou passadas 24 horas, é um pedido novo", async () => {
    await ask(service);
    await sql(service, "update public.pedidos_contacto set contacted_at = now()");
    expect(await ask(service)).toBe("novo");
    await sql(admin, "update public.pedidos_contacto set created_at = now() - interval '25 hours', contacted_at = null");
    expect(await ask(service)).toBe("novo");
    expect(await count("public.pedidos_contacto")).toBe(3);
  });

  it("para aos 30 pedidos novos numa hora, e dois envios ao mesmo tempo não se repetem", async () => {
    const same = await Promise.all([ask(service), ask(service), ask(service)]);
    expect(same.toSorted()).toEqual(["novo", "repetido", "repetido"]);
    for (let i = 10; i < 39; i++) expect(await ask(service, { contacto: `+3519123456${i}` })).toBe("novo");
    expect(await ask(service, { contacto: "+351912345699" })).toBe("limite");
    expect(await count("public.pedidos_contacto")).toBe(30);
    await sql(admin, "update public.pedidos_contacto set created_at = now() - interval '2 hours'");
    expect(await ask(service, { contacto: "+351912345699" })).toBe("novo");
  });

  it("recusa dados que o site nunca enviaria", async () => {
    for (const values of [
      { oficina: "" },
      { oficina: "x".repeat(121) },
      { canal: "fax" },
      { contacto: "912 345 678" },
      { canal: "email", contacto: "Geral@Oficina.pt" },
      { canal: "chamada", contacto: "geral@oficina.pt" },
    ]) {
      expect((await pgError(ask(service, values))).code, JSON.stringify(values)).toBe("23514");
    }
  });

  it("apaga os pedidos com mais de 6 meses", async () => {
    await ask(service);
    await ask(service, { canal: "email", contacto: "geral@oficina.pt" });
    await sql(admin, "update public.pedidos_contacto set created_at = now() - interval '6 months 1 day' where canal = 'email'");
    const [row] = await sql<{ n: number }>(service, "select public.apagar_pedidos_contacto_antigos() as n");
    expect(row.n).toBe(1);
    expect(await sql(service, "select canal from public.pedidos_contacto")).toEqual([{ canal: "whatsapp" }]);
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";
import { checkTrialRequest, formatPhone, parseEmail, parsePhone, parseWorkshopName, trialErrorText } from "@/lib/trial-request";

// O aviso no Telegram tem testes próprios (telegram.test.ts).
vi.mock("next/server", async (original) => ({ ...(await original<typeof import("next/server")>()), after: vi.fn() }));

describe("telefone", () => {
  it.each([
    ["912345678", "+351912345678"],
    ["912 345 678", "+351912345678"],
    ["91 234 56 78", "+351912345678"],
    ["912-345-678", "+351912345678"],
    ["+351 912 345 678", "+351912345678"],
    ["+351912345678", "+351912345678"],
    ["00351 912 345 678", "+351912345678"],
    ["351 912 345 678", "+351912345678"],
    ["(+351) 912.345.678", "+351912345678"],
    ["  936 000 111 ", "+351936000111"],
    ["\u202A912\u00A0345\u00A0678\u202C", "+351912345678"],
    ["255 123 456", "+351255123456"],
    ["300 123 456", "+351300123456"],
  ])("português: %s", (raw, expected) => expect(parsePhone(raw)).toBe(expected));

  it.each([
    ["+34 612 34 56 78", "+34612345678"],
    ["0034 612 345 678", "+34612345678"],
    ["+33 6 12 34 56 78", "+33612345678"],
    ["+44 (0)7911 123456", "+447911123456"],
    ["+55 11 91234-5678", "+5511912345678"],
    ["+1 (415) 555-2671", "+14155552671"],
    ["+41 79 123 45 67", "+41791234567"],
  ])("de outro país, com indicativo: %s", (raw, expected) => expect(parsePhone(raw)).toBe(expected));

  it.each([
    "",
    "   ",
    "91234567", // falta um algarismo
    "9123456789", // um a mais
    "+351 91234567",
    "+351 812 345 678",
    "612 345 678", // espanhol sem indicativo
    "942 345 678", // não há telemóveis começados por 94
    "+0912345678",
    "+1234567", // curto de mais
    "+1234567890123456", // comprido de mais
    "912 345 678 ou 913 000 000",
    "912345678a",
    "geral@oficina.pt",
    "++351912345678",
  ])("recusa: %s", (raw) => expect(parsePhone(raw)).toBeNull());

  it("mostra os portugueses em grupos de três", () => {
    expect(formatPhone("+351912345678")).toBe("912\u00A0345\u00A0678");
    expect(formatPhone("+34612345678")).toBe("+34612345678");
  });
});

describe("email", () => {
  it.each([
    ["geral@oficina.pt", "geral@oficina.pt"],
    ["  Geral@Oficina.PT ", "geral@oficina.pt"],
    ["ze.silva+site@mail.oficina-silva.com.pt", "ze.silva+site@mail.oficina-silva.com.pt"],
    ["o'neill@oficina.pt", "o'neill@oficina.pt"],
  ])("aceita: %s", (raw, expected) => expect(parseEmail(raw)).toBe(expected));

  it.each([
    "",
    "oficina",
    "oficina.pt",
    "@oficina.pt",
    "ze@",
    "ze@oficina",
    "ze@oficina.p",
    "ze@oficina..pt",
    "ze..silva@oficina.pt",
    ".ze@oficina.pt",
    "ze silva@oficina.pt",
    "ze@oficina,pt",
    "ze@@oficina.pt",
    "ze@-oficina.pt",
    "912345678",
    `${"a".repeat(65)}@oficina.pt`,
    `a@${"b".repeat(60)}.${"c".repeat(60)}.${"d".repeat(60)}.${"e".repeat(60)}.${"f".repeat(20)}.pt`,
  ])("recusa: %s", (raw) => expect(parseEmail(raw)).toBeNull());
});

describe("pedido inteiro", () => {
  it("arruma o nome da oficina numa linha", () => {
    expect(parseWorkshopName("  Auto \n  Silva\t& Filhos ")).toBe("Auto Silva & Filhos");
    expect(parseWorkshopName(" \n ")).toBeNull();
    expect(parseWorkshopName("x".repeat(300))).toHaveLength(120);
  });

  it("diz o que falta, pela ordem dos campos", () => {
    expect(checkTrialRequest({})).toEqual({ ok: false, errors: ["oficina", "canal"] });
    expect(checkTrialRequest({ oficina: "", canal: "chamada", contacto: "12" })).toEqual({ ok: false, errors: ["oficina", "telefone"] });
    expect(checkTrialRequest({ oficina: "Auto", canal: "email", contacto: "912345678" })).toEqual({ ok: false, errors: ["email"] });
    expect(checkTrialRequest({ oficina: "Auto", canal: "fax", contacto: "912345678" })).toEqual({ ok: false, errors: ["canal"] });
    expect(checkTrialRequest({ oficina: 1, canal: ["email"], contacto: {} })).toEqual({ ok: false, errors: ["oficina", "canal"] });
  });

  it("devolve o pedido arrumado", () => {
    expect(checkTrialRequest({ oficina: " Auto Silva ", canal: "whatsapp", contacto: "912 345 678" })).toEqual({
      ok: true,
      request: { oficina: "Auto Silva", canal: "whatsapp", contacto: "+351912345678" },
    });
  });

  it("tem uma mensagem para cada erro", () => {
    for (const field of ["oficina", "canal", "telefone", "email"] as const) {
      for (const empty of [true, false]) expect(trialErrorText(field, empty)).toMatch(/^[A-ZÀ-Ú].+\.$/);
    }
  });
});

const rpc = vi.hoisted(() => vi.fn());
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => ({ rpc }) }));

describe("rota /api/pedido", () => {
  const good = { oficina: "Auto Segredo", canal: "whatsapp", contacto: "912 345 678", origem: "precos", fonte: "instagram", campanha: "site-novo" };
  let visitor = 0;

  async function post(body: unknown, options: { host?: string; origin?: string; type?: string; ip?: string } = {}) {
    const { host = "drivecell.pt", type = "application/json", ip = `10.0.0.${++visitor}` } = options;
    const { origin = `https://${host}` } = options;
    const { POST } = await import("@/app/api/pedido/route");
    const response = await POST(
      new Request(`https://${host}/api/pedido`, {
        method: "POST",
        headers: { host, origin, "content-type": type, "x-real-ip": ip },
        body: typeof body === "string" ? body : JSON.stringify(body),
      }),
    );
    return { status: response.status, body: (await response.json()) as Record<string, unknown> };
  }

  const logs: string[] = [];
  beforeEach(() => {
    rpc.mockReset().mockResolvedValue({ data: "novo", error: null });
    vi.unstubAllEnvs();
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "production");
    logs.length = 0;
    for (const level of ["info", "error", "log", "warn"] as const) {
      vi.spyOn(console, level).mockImplementation((...args) => void logs.push(args.join(" ")));
    }
  });

  it("no site publicado guarda o pedido arrumado", async () => {
    expect(await post(good)).toEqual({ status: 200, body: { ok: true } });
    expect(rpc).toHaveBeenCalledExactlyOnceWith("registar_pedido_contacto", {
      p_oficina: "Auto Segredo",
      p_canal: "whatsapp",
      p_contacto: "+351912345678",
      p_origem: "precos",
      p_fonte: "instagram",
      p_campanha: "site-novo",
    });
  });

  it.each([
    ["next dev", { NODE_ENV: "development", VERCEL_ENV: "" }, "localhost:3001"],
    ["next start no localhost", { NODE_ENV: "production", VERCEL_ENV: "" }, "localhost:3000"],
    ["127.0.0.1", { NODE_ENV: "production", VERCEL_ENV: "" }, "127.0.0.1:3000"],
    ["versão de teste da Vercel", { NODE_ENV: "production", VERCEL_ENV: "preview" }, "teste.vercel.app"],
  ])("simula e não toca na base de dados: %s", async (_name, env, host) => {
    for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);
    expect(await post(good, { host })).toEqual({ status: 200, body: { ok: true } });
    expect((await post({ ...good, oficina: "Falha" }, { host })).status).toBe(503);
    expect(rpc).not.toHaveBeenCalled();
  });

  it("nunca diz que está feito quando não guardou", async () => {
    rpc.mockResolvedValue({ data: null, error: { code: "42P01", message: "a tabela não existe" } });
    expect(await post(good)).toMatchObject({ status: 503, body: { ok: false, erro: "envio" } });
    rpc.mockRejectedValue(new Error("sem rede"));
    expect((await post(good)).status).toBe(503);
    rpc.mockResolvedValue({ data: "limite", error: null });
    expect(await post(good)).toMatchObject({ status: 429, body: { ok: false, erro: "limite" } });
  });

  it("recusa robôs, outros sites e pedidos estragados sem guardar", async () => {
    expect((await post({ ...good, confirmacao: "x" })).status).toBe(400);
    expect((await post(good, { origin: "https://outro.pt" })).status).toBe(403);
    expect((await post(good, { origin: "null" })).status).toBe(403);
    expect((await post(good, { type: "text/plain" })).status).toBe(403);
    expect((await post("{")).status).toBe(400);
    expect((await post("null")).status).toBe(400);
    expect((await post({ ...good, oficina: "x".repeat(5000) })).status).toBe(413);
    expect(await post({ ...good, contacto: "12" })).toMatchObject({ status: 422, body: { campos: ["telefone"] } });
    expect(rpc).not.toHaveBeenCalled();
  });

  it("limita os envios de cada visitante", async () => {
    for (let i = 0; i < 5; i++) expect((await post(good, { ip: "192.0.2.1" })).status).toBe(200);
    expect((await post(good, { ip: "192.0.2.1" })).status).toBe(429);
    expect((await post(good, { ip: "192.0.2.2" })).status).toBe(200);
  });

  it("limpa a origem, a fonte e a campanha", async () => {
    await post({ ...good, origem: "inventada", fonte: "<b>", campanha: 7 });
    expect(rpc.mock.lastCall?.[1]).toMatchObject({ p_origem: "bloco-contacto", p_fonte: "direto", p_campanha: "-" });
  });

  it("os registos do servidor nunca levam o nome nem o contacto", async () => {
    await post(good);
    rpc.mockResolvedValue({ data: null, error: { code: "23514", message: "violates check constraint" } });
    await post(good);
    vi.stubEnv("VERCEL_ENV", "preview");
    await post(good);
    expect(logs.length).toBeGreaterThan(0);
    expect(logs.join("\n")).not.toMatch(/segredo|912|345|instagram/i);
  });
});

describe("administração", () => {
  it("põe primeiro quem espera há mais tempo", async () => {
    const { sortTrialRequests, loadTrialRequests } = await import("@/lib/admin/trial-requests");
    const { requests } = await loadTrialRequests(true);
    const waiting = requests.filter((r) => !r.contacted_at);
    expect(requests.slice(0, waiting.length)).toEqual(waiting);
    expect(waiting.map((r) => r.created_at)).toEqual(waiting.map((r) => r.created_at).toSorted());
    expect(sortTrialRequests([...requests].reverse())).toEqual(requests);
  });

  it("os pedidos inventados só têm contactos da DriveCell", async () => {
    const { loadTrialRequests } = await import("@/lib/admin/trial-requests");
    const { CONTACT_EMAIL, CONTACT_PHONE } = await import("@/lib/contact");
    for (const { contacto } of (await loadTrialRequests(true)).requests) expect([CONTACT_EMAIL, CONTACT_PHONE]).toContain(contacto);
  });

  it("avisa quando passam as 24 horas", async () => {
    const { waitingTime } = await import("@/lib/admin/trial-requests");
    const now = Date.parse("2027-01-04T12:00:00Z");
    const after = (hours: number) => waitingTime(new Date(now - hours * 3_600_000).toISOString(), now);
    expect(after(0.5)).toEqual({ text: "Pediu há menos de 1 hora", late: false });
    expect(after(1)).toEqual({ text: "Pediu há 1 hora", late: false });
    expect(after(23.9)).toEqual({ text: "Pediu há 23 horas", late: false });
    expect(after(24)).toEqual({ text: "Pediu há 24 horas, já passou das 24 horas", late: true });
    expect(after(75)).toEqual({ text: "Pediu há 3 dias, já passou das 24 horas", late: true });
  });
});

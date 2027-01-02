import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const rpc = vi.fn();
const later: Array<() => unknown> = [];
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => ({ rpc }) }));
vi.mock("next/server", async (original) => ({
  ...(await original<typeof import("next/server")>()),
  after: (task: () => unknown) => later.push(task),
}));

import { POST } from "@/app/api/pedido/route";
import { TrialRequestList } from "@/components/admin/trial-request-list";
import { sendTrialAlert, telegramIsOn, TRIAL_ALERT } from "@/lib/telegram";

const TOKEN = "123456:chave-de-teste";
const telegram = vi.fn();
let visitor = 0;

/** Como um pedido no site publicado. */
const order = (values: Record<string, unknown> = {}) =>
  POST(
    new Request("https://drivecell.pt/api/pedido", {
      method: "POST",
      headers: {
        host: "drivecell.pt",
        origin: "https://drivecell.pt",
        "content-type": "application/json",
        "x-real-ip": `10.0.0.${++visitor}`,
      },
      body: JSON.stringify({ oficina: "Auto Segredo", canal: "chamada", contacto: "912 345 678", origem: "precos", ...values }),
    }),
  );

beforeEach(() => {
  later.length = 0;
  rpc.mockReset().mockResolvedValue({ data: "novo", error: null });
  telegram.mockReset().mockResolvedValue(new Response("{}", { status: 200 }));
  vi.stubGlobal("fetch", telegram);
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("VERCEL_ENV", "production");
  vi.stubEnv("TELEGRAM_BOT_TOKEN", TOKEN);
  vi.stubEnv("TELEGRAM_CHAT_ID", "42");
  for (const level of ["info", "warn", "error"] as const) vi.spyOn(console, level).mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("aviso no Telegram", () => {
  it("sai uma vez por pedido novo, só depois de responder", async () => {
    const response = await order();
    expect(await response.json()).toEqual({ ok: true });
    expect(telegram).not.toHaveBeenCalled();
    expect(later).toHaveLength(1);
    await later[0]();
    expect(telegram).toHaveBeenCalledTimes(1);
    const [url, init] = telegram.mock.calls[0];
    expect(url).toBe(`https://api.telegram.org/bot${TOKEN}/sendMessage`);
    expect(JSON.parse(init.body)).toMatchObject({ chat_id: "42", text: TRIAL_ALERT });
  });

  it("nunca leva o nome da oficina nem o contacto", async () => {
    await order();
    await later[0]();
    expect(telegram.mock.calls[0][1].body).not.toMatch(/Segredo|912|345|chamada/);
    expect(TRIAL_ALERT).toContain("/admin/site");
  });

  it.each(["repetido", "limite"])("não sai quando a base de dados responde %s", async (data) => {
    rpc.mockResolvedValue({ data, error: null });
    await order();
    expect(later).toHaveLength(0);
  });

  it("não sai se o pedido não ficou guardado", async () => {
    rpc.mockResolvedValue({ data: null, error: { code: "X", message: "em baixo" } });
    expect((await order()).status).toBe(503);
    expect(later).toHaveLength(0);
  });

  it.each([
    ["fora do site publicado", { NODE_ENV: "development" }],
    ["numa versão de teste", { VERCEL_ENV: "preview" }],
  ])("não sai nem guarda %s", async (_where, env) => {
    Object.entries(env).forEach(([key, value]) => vi.stubEnv(key, value));
    expect((await order()).status).toBe(200);
    expect(rpc).not.toHaveBeenCalled();
    expect(later).toHaveLength(0);
  });

  it("tenta duas vezes e não lança erro nem escreve a chave nos registos", async () => {
    telegram.mockRejectedValueOnce(new Error(`falhou https://api.telegram.org/bot${TOKEN}`)).mockResolvedValueOnce(new Response("{}", { status: 401 }));
    expect(await sendTrialAlert()).toBe(false);
    expect(telegram).toHaveBeenCalledTimes(2);
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain(TOKEN);
  });

  it("à segunda, conta como enviado", async () => {
    telegram.mockRejectedValueOnce(new Error("rede"));
    expect(await sendTrialAlert()).toBe(true);
  });

  it("sem as chaves fica desligado, e o pedido é aceite na mesma", async () => {
    vi.stubEnv("TELEGRAM_CHAT_ID", " ");
    expect(telegramIsOn()).toBe(false);
    expect((await order()).status).toBe(200);
    expect(await later[0]()).toBe(false);
    expect(telegram).not.toHaveBeenCalled();
  });

  it("a administração diz quando o aviso está desligado", () => {
    const page = (alertOff: boolean) =>
      renderToStaticMarkup(createElement(TrialRequestList, { requests: [], error: null, invented: false, alertOff }));
    expect(page(true)).toContain("O aviso no Telegram está desligado");
    expect(page(false)).not.toContain("Telegram");
  });
});

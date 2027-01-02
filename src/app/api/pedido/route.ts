import { after, NextResponse } from "next/server";
import { sendTrialAlert } from "@/lib/telegram";
import { checkTrialRequest } from "@/lib/trial-request";
import {
  cleanTrialSource,
  saveTrialRequest,
  SIMULATED_FAILURE,
  tooManyFrom,
  trialRequestsAreSimulated,
} from "@/lib/trial-request-server";

export const dynamic = "force-dynamic";

const MAX_BODY = 4_000;

type Failure = "pedido" | "campos" | "limite" | "envio";
const fail = (status: number, erro: Failure, campos?: string[]) =>
  NextResponse.json({ ok: false, erro, campos }, { status });

/** Só as páginas do próprio site. Os browsers mandam sempre a origem num POST. */
function sameSite(request: Request): boolean {
  try {
    return new URL(request.headers.get("origin") ?? "").host === request.headers.get("host");
  } catch {
    return false;
  }
}

/**
 * Recebe o pedido dos dias grátis (<TrialForm>). É uma rota e não uma server action para continuar a funcionar em
 * páginas abertas antes de uma publicação nova, e para não recarregar o ecrã de quem está na oficina de exemplo.
 * Os registos do servidor nunca levam o nome nem o contacto.
 */
export async function POST(request: Request) {
  if (!sameSite(request) || !request.headers.get("content-type")?.startsWith("application/json")) {
    return fail(403, "pedido");
  }
  const text = await request.text();
  if (text.length > MAX_BODY) return fail(413, "pedido");

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== "object") return fail(400, "pedido");
    body = parsed as Record<string, unknown>;
  } catch {
    return fail(400, "pedido");
  }

  // Campo escondido preenchido: é um robô. Responde com erro, e não com um falso sucesso, para uma pessoa a quem o
  // browser o tenha preenchido ver o link do WhatsApp em vez de ficar à espera de uma resposta que não vem.
  if (body.confirmacao) return fail(400, "pedido");

  const check = checkTrialRequest(body);
  if (!check.ok) return fail(422, "campos", check.errors);

  if (trialRequestsAreSimulated(request.headers.get("host"))) {
    await new Promise((resolve) => setTimeout(resolve, 600));
    if (check.request.oficina.toLowerCase() === SIMULATED_FAILURE) return fail(503, "envio");
    console.info("[pedido] simulado: nada foi guardado");
    return NextResponse.json({ ok: true });
  }

  const visitor = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0].trim();
  if (visitor && tooManyFrom(visitor)) return fail(429, "limite");

  let result: Awaited<ReturnType<typeof saveTrialRequest>>;
  try {
    result = await saveTrialRequest(check.request, cleanTrialSource(body));
  } catch (error) {
    console.error("[pedido] falha ao guardar", error instanceof Error ? error.message : "erro desconhecido");
    return fail(503, "envio");
  }
  if (result === "limite") return fail(429, "limite");
  // Depois de responder: quem pede não fica à espera do Telegram, nem vê um erro se o aviso falhar.
  if (result === "novo") after(sendTrialAlert);
  return NextResponse.json({ ok: true });
}

import { createAdminClient } from "@/lib/supabase/admin";
import { TRIAL_ORIGINS, type TrialOrigin, type TrialRequest } from "./trial-request";

/** Só no servidor: guardar os pedidos dos dias grátis, ou fingir que se guardam. */

/**
 * Fora do site publicado nada é guardado, porque o .env.local aponta para a base de dados de produção.
 * Na dúvida guarda a sério: se falhar, a pessoa vê o erro e o WhatsApp, e nunca um "está feito" que é mentira.
 */
export function trialRequestsAreSimulated(host: string | null): boolean {
  if (process.env.NODE_ENV !== "production" || process.env.VERCEL_ENV === "preview") return true;
  return /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host ?? "");
}

/** Para ver o formulário a falhar no localhost: escrever isto no nome da oficina. */
export const SIMULATED_FAILURE = "falha";

export type TrialSource = { origem: TrialOrigin; fonte: string; campanha: string };

/** Origem, fonte e campanha chegam do browser: só passa o que tem a forma esperada. */
export function cleanTrialSource(input: { origem?: unknown; fonte?: unknown; campanha?: unknown }): TrialSource {
  const code = (value: unknown, fallback: string) =>
    typeof value === "string" && /^[a-z0-9._-]{1,40}$/.test(value) ? value : fallback;
  return {
    origem: TRIAL_ORIGINS.includes(input.origem as TrialOrigin) ? (input.origem as TrialOrigin) : "bloco-contacto",
    fonte: code(input.fonte, "direto"),
    campanha: code(input.campanha, "-"),
  };
}

/**
 * Guarda o pedido. "repetido": o mesmo contacto já esperava resposta, fica só um. "limite": houve pedidos a mais na
 * última hora (ver a migração).
 */
export async function saveTrialRequest(request: TrialRequest, source: TrialSource): Promise<"novo" | "repetido" | "limite"> {
  const { data, error } = await createAdminClient().rpc("registar_pedido_contacto", {
    p_oficina: request.oficina,
    p_canal: request.canal,
    p_contacto: request.contacto,
    p_origem: source.origem,
    p_fonte: source.fonte,
    p_campanha: source.campanha,
  });
  if (error) throw new Error(`${error.code}: ${error.message}`);
  // Na dúvida conta como novo: mais vale um aviso a mais do que um pedido sem resposta.
  return data === "limite" || data === "repetido" ? data : "novo";
}

// ---------------------------------------------------------------------------
// Limite por visitante
// ---------------------------------------------------------------------------

const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 5;
const MAX_VISITORS = 5_000;
const recent = new Map<string, number[]>();

/**
 * Primeiro travão: 5 envios em 10 minutos por endereço de internet. Vive só na memória deste servidor e não se
 * guarda nem se regista em lado nenhum; o limite que vale para todos os servidores está na base de dados.
 */
export function tooManyFrom(visitor: string, now = Date.now()): boolean {
  const times = (recent.get(visitor) ?? []).filter((time) => now - time < WINDOW_MS);
  if (times.length >= MAX_PER_WINDOW) return true;
  if (recent.size >= MAX_VISITORS) recent.clear();
  recent.set(visitor, [...times, now]);
  return false;
}

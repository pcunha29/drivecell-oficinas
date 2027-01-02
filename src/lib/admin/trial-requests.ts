import { CONTACT_EMAIL, CONTACT_PHONE } from "@/lib/contact";
import { createAdminClient } from "@/lib/supabase/admin";
import type { TrialChannel } from "@/lib/trial-request";

/** Pedidos dos dias grátis, para o /admin/site. */

export type AdminTrialRequest = {
  id: string;
  oficina: string;
  canal: TrialChannel;
  contacto: string;
  origem: string;
  fonte: string;
  campanha: string;
  created_at: string;
  contacted_at: string | null;
};

/** O que prometemos no formulário. */
export const ANSWER_HOURS = 24;
const HOUR = 3_600_000;

/** Por contactar primeiro, do mais antigo para o mais recente; depois os já contactados, do mais recente para trás. */
export function sortTrialRequests(list: readonly AdminTrialRequest[]): AdminTrialRequest[] {
  return [...list].sort((a, b) => {
    if (!a.contacted_at !== !b.contacted_at) return a.contacted_at ? 1 : -1;
    return a.contacted_at ? b.created_at.localeCompare(a.created_at) : a.created_at.localeCompare(b.created_at);
  });
}

/** Há quanto tempo espera por resposta, e se já passou das 24 horas. */
export function waitingTime(createdAt: string, now = Date.now()): { text: string; late: boolean } {
  const elapsed = Math.max(0, now - new Date(createdAt).getTime());
  const late = elapsed >= ANSWER_HOURS * HOUR;
  const hours = Math.floor(elapsed / HOUR);
  const days = Math.floor(hours / 24);
  const ago =
    hours < 1
      ? "há menos de 1 hora"
      : hours < 48
        ? `há ${hours} hora${hours === 1 ? "" : "s"}`
        : `há ${days} dias`;
  return { text: late ? `Pediu ${ago}, já passou das ${ANSWER_HOURS} horas` : `Pediu ${ago}`, late };
}

export async function loadTrialRequests(
  invented: boolean,
): Promise<{ requests: AdminTrialRequest[]; error: string | null }> {
  if (invented) return { requests: sortTrialRequests(inventedRequests()), error: null };
  try {
    const { data, error } = await createAdminClient()
      .from("pedidos_contacto")
      .select("id, oficina, canal, contacto, origem, fonte, campanha, created_at, contacted_at")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw new Error(error.message);
    return { requests: sortTrialRequests((data ?? []) as AdminTrialRequest[]), error: null };
  } catch (error) {
    return { requests: [], error: error instanceof Error ? error.message : "Erro ao carregar." };
  }
}

// ---------------------------------------------------------------------------
// Lista inventada (localhost). Vive na memória do servidor e volta ao início quando ele arranca.
// Os contactos são os da própria DriveCell, para os botões nunca ligarem nem escreverem a desconhecidos.
// ---------------------------------------------------------------------------

const memory = globalThis as typeof globalThis & { inventedTrialRequests?: AdminTrialRequest[] };

function inventedRequests(): AdminTrialRequest[] {
  const ago = (hours: number) => new Date(Date.now() - hours * HOUR).toISOString();
  const id = (n: number) => `00000000-0000-4000-8000-00000000000${n}`;
  return (memory.inventedTrialRequests ??= [
    {
      id: id(1),
      oficina: "Oficina Inventada",
      canal: "whatsapp",
      contacto: CONTACT_PHONE,
      origem: "cabecalho",
      fonte: "instagram",
      campanha: "site-novo",
      created_at: ago(2),
      contacted_at: null,
    },
    {
      id: id(2),
      oficina: "Auto Faz de Conta",
      canal: "chamada",
      contacto: CONTACT_PHONE,
      origem: "exemplo",
      fonte: "meta",
      campanha: "o-que-e",
      created_at: ago(27),
      contacted_at: null,
    },
    {
      id: id(3),
      oficina: "Garagem de Exemplo, Unipessoal Lda",
      canal: "email",
      contacto: CONTACT_EMAIL,
      origem: "bloco-contacto",
      fonte: "direto",
      campanha: "-",
      created_at: ago(5),
      contacted_at: null,
    },
    {
      id: id(4),
      oficina: "Mecânica Imaginária",
      canal: "whatsapp",
      contacto: CONTACT_PHONE,
      origem: "precos",
      fonte: "google",
      campanha: "-",
      created_at: ago(50),
      contacted_at: ago(44),
    },
  ]);
}

export function setInventedRequestContacted(id: string, contacted: boolean) {
  memory.inventedTrialRequests = inventedRequests().map((request) =>
    request.id === id ? { ...request, contacted_at: contacted ? new Date().toISOString() : null } : request,
  );
}

export function removeInventedRequest(id: string) {
  memory.inventedTrialRequests = inventedRequests().filter((request) => request.id !== id);
}

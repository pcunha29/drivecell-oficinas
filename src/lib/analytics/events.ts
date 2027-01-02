"use client";

import { track } from "@vercel/analytics";
import { demoContactTag, withContactTag } from "@/lib/contact";
import type { TrialChannel, TrialField, TrialOrigin } from "@/lib/trial-request";

/**
 * De onde veio o pedido dos dias grátis (para comparar no painel da Vercel).
 * "mostrar" era a ligação "Preferes que te mostremos? Fala connosco.", que saiu com a chegada do formulário.
 */
export type DemoOrigin = DemoCtaOrigin | "bloco-contacto" | "mostrar" | "entrar" | "modelos";
export type DemoChannel = "whatsapp" | "email";
/**
 * Botões "Pedir 30 dias grátis" (até 29/12/2026, "Pedir demonstração"; os nomes dos eventos vêm daí). Abrem o
 * formulário: o clique é cta_demonstracao e ainda não é um pedido. Antes do formulário, no telemóvel abriam logo o
 * WhatsApp e contavam como pedido_demonstracao, por isso os números de antes e depois não se comparam diretamente.
 */
export type DemoCtaOrigin = "cabecalho" | "hero" | "precos" | "perguntas" | "exemplo";
/**
 * Por onde se entrou na oficina de exemplo: o botão do site em que se clicou, "link_direto" (Facebook,
 * WhatsApp, endereço escrito) ou "site" (veio do site mas noutro separador, sem passar pela contagem do botão).
 */
export type ExampleOrigin = "hero" | "videos" | "modelos" | "formulario" | "link_direto" | "site";

/**
 * O que se passou com a oficina de exemplo desde que a página foi carregada. Vive só em memória,
 * não identifica ninguém e desaparece ao recarregar ou fechar.
 */
export const exampleVisit = {
  state: "nao" as "nao" | "abriu" | "mexeu",
  /** O clique no botão do site já contou esta entrada. */
  countedByClick: false,
};

/**
 * Eventos de conversão (Vercel Web Analytics, sem cookies).
 * Nomes curtos e estáveis: mudar o nome parte o histórico no painel.
 * No plano Pro cada evento leva até 32 propriedades (vercel.com/docs/analytics/limits-and-pricing). A fonte
 * do pedido continua num evento à parte (pedido_por_fonte), de quando o limite era 2, para não partir o histórico.
 * O painel não cruza propriedades: cada valor tem de se perceber sozinho.
 * `exemplo` diz se quem pediu tinha aberto a oficina de exemplo, ou mexido nela, antes de pedir.
 */
export function trackDemoRequest(channel: DemoChannel, origin: DemoOrigin) {
  try {
    track("pedido_demonstracao", { canal: channel, origem: origin, exemplo: exampleVisit.state });
    const { fonte, campanha } = currentAttribution();
    track("pedido_por_fonte", { fonte, campanha });
  } catch {
    // Analytics nunca pode partir a navegação.
  }
}

export function trackDemoCta(origin: DemoCtaOrigin) {
  try {
    track("cta_demonstracao", { origem: origin, fonte: currentAttribution().fonte });
  } catch {
    // idem
  }
}

/**
 * Formulário dos dias grátis. Aberto: a janela abriu ou, no bloco de contacto, a pessoa começou a usá-lo.
 * Nenhum destes eventos leva o nome da oficina, o telefone ou o email.
 */
export function trackTrialFormOpen(origin: TrialOrigin) {
  try {
    track("formulario_aberto", { origem: origin, fonte: currentAttribution().fonte });
  } catch {
    // idem
  }
}

export function trackTrialFormSent(channel: TrialChannel, origin: TrialOrigin) {
  try {
    track("formulario_enviado", { canal: channel, origem: origin, ...currentAttribution() });
  } catch {
    // idem
  }
}

/** Campo por corrigir; "envio" quando o pedido não chegou a ser guardado e "limite" quando houve pedidos a mais. */
export function trackTrialFormError(field: TrialField | "envio" | "limite") {
  try {
    track("formulario_erro", { campo: field });
  } catch {
    // idem
  }
}

/** Entrada na oficina de exemplo: clique no botão do site, ou chegada direta (ver trackExampleEntry). */
export function trackExampleOpen(origin: ExampleOrigin) {
  try {
    track("exemplo_aberto", { origem: origin, ...currentAttribution() });
  } catch {
    // idem
  }
}

/** Primeira alteração feita na oficina de exemplo: alguém mexeu mesmo. Nunca leva o que foi escrito. */
export function trackExampleUse() {
  exampleVisit.state = "mexeu";
  try {
    track("exemplo_usado", { fonte: currentAttribution().fonte });
  } catch {
    // idem
  }
}

/**
 * No clique num link de contacto (wa.me/mailto): acrescenta a etiqueta "fonte, página"
 * à mensagem/assunto, a partir do href original (cliques repetidos não acumulam).
 */
export function tagContactLink(link: HTMLAnchorElement) {
  try {
    link.dataset.baseHref ??= link.href;
    const tag = demoContactTag(currentAttribution().fonte, window.location.pathname);
    link.href = withContactTag(link.dataset.baseHref, tag);
  } catch {
    // Sem etiqueta, o link original continua a funcionar.
  }
}

/** Modelos grátis para descarregar (páginas /modelos/...). */
export type TemplateFormat = "pdf" | "xlsx" | "docx";

export function trackTemplateDownload(modelo: string, formato: TemplateFormat) {
  try {
    track("modelo_descarregado", { modelo, formato });
  } catch {
    // idem
  }
}

export function trackInterestSignup() {
  try {
    track("interessado_registado");
  } catch {
    // idem
  }
}

// ---------------------------------------------------------------------------
// Fonte da visita (primeiro contacto da sessão)
// ---------------------------------------------------------------------------

export type Attribution = { fonte: string; campanha: string };

const STORAGE_KEY = "drivecell-fonte";
const NONE: Attribution = { fonte: "direto", campanha: "-" };

/** Só letras, números, "-", "_" e "."; minúsculas; no máximo 40 caracteres. */
function clean(value: string | null | undefined): string {
  return (value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

/**
 * Fonte e campanha a partir do endereço de entrada (código puro, sem dados pessoais):
 * utm_source/utm_campaign se existirem; senão o domínio de onde veio (sem caminho);
 * senão "direto".
 */
export function attributionFrom(search: string, referrer: string, ownHost: string): Attribution {
  const params = new URLSearchParams(search);
  const utmSource = clean(params.get("utm_source"));
  if (utmSource) {
    return { fonte: utmSource, campanha: clean(params.get("utm_campaign")) || "-" };
  }
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, "");
    if (host && host !== ownHost.replace(/^www\./, "")) {
      return { fonte: clean(host), campanha: "-" };
    }
  } catch {
    // Sem referrer (ou inválido): visita direta.
  }
  return NONE;
}

/**
 * Guarda a fonte da visita nesta sessão (chamar ao carregar o site): uma fonte conhecida
 * (UTM ou outro site) substitui a anterior; uma visita direta nunca apaga a que já existe.
 */
export function rememberAttribution() {
  try {
    const value = attributionFrom(window.location.search, document.referrer, window.location.hostname);
    if (value.fonte === NONE.fonte && sessionStorage.getItem(STORAGE_KEY)) return;
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Sem sessionStorage (modo privado, bloqueado): fica "direto".
  }
}

export function currentAttribution(): Attribution {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null") as Partial<Attribution> | null;
    if (saved?.fonte) return { fonte: clean(saved.fonte) || "direto", campanha: clean(saved.campanha) || "-" };
  } catch {
    // idem
  }
  return NONE;
}

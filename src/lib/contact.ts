import { isExamplePath } from "@/lib/example/mode";
import { PRICING } from "@/lib/pricing";

/**
 * Contactos do DriveCell Oficinas (pedir os dias grátis, reativar contas).
 * Marcadores a substituir pelos valores reais antes de publicar.
 */
export const CONTACT_EMAIL = "geral@drivecell.pt";
/** Formato internacional sem espaços nem "+", como o wa.me exige (ex. 351912345678). */
export const CONTACT_PHONE = "+351913614963";

/** O número como se lê em Portugal: "913 614 963" (com espaços que não partem a linha). */
export const CONTACT_PHONE_LABEL = CONTACT_PHONE.replace(/^\+351/, "").replace(/(\d{3})(?=\d)/g, "$1\u00A0");

/** Pedido dos dias grátis: pronta a enviar, sem espaços por preencher. O nome, a oficina e o email pedem-se na resposta. */
export const TRIAL_WHATSAPP_TEXT = `Olá! Quero os ${PRICING.trialDays} dias grátis do DriveCell para a minha oficina.`;
export const TRIAL_EMAIL_SUBJECT = `${PRICING.trialDays} dias grátis do DriveCell`;
/** O mesmo pedido, feito dentro da oficina de exemplo. */
export const EXAMPLE_WHATSAPP_TEXT = `Olá! Experimentei a oficina de exemplo e quero os ${PRICING.trialDays} dias grátis do DriveCell para a minha oficina.`;
/** "Fala connosco": quem prefere que lhe mostremos o programa. */
export const SHOW_WHATSAPP_TEXT = "Olá! Gostava que me mostrassem o DriveCell.";

export function whatsappUrl(text?: string): string {
  const base = `https://wa.me/${CONTACT_PHONE.replace(/\D/g, "")}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function mailtoUrl(subject?: string, body?: string): string {
  const base = `mailto:${CONTACT_EMAIL}`;
  if (!subject) return base;
  return `${base}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ""}`;
}

/** Email com o pedido dos dias grátis já escrito. */
export const TRIAL_MAILTO = mailtoUrl(TRIAL_EMAIL_SUBJECT, TRIAL_WHATSAPP_TEXT);

/** Endereço dentro do código QR do contacto. Se mudar, refazer o desenho com scripts/qr-whatsapp.swift. */
export const QR_WHATSAPP_URL = whatsappUrl(`${TRIAL_WHATSAPP_TEXT} (site, QR)`);

/**
 * Etiqueta curta para a mensagem/assunto de um pedido, para quem responde
 * saber de onde veio o contacto: "Google, preços", "site, página inicial". Sem nada a acrescentar
 * (visita direta numa página sem nome próprio), fica só "site".
 * `fonte` vem da atribuição da visita (utm_source ou domínio de origem; "direto" se nenhum).
 */
export function demoContactTag(fonte: string, pathname: string): string {
  const f = fonte.toLowerCase();
  const source =
    f === "direto" || !f
      ? "site"
      : f.includes("google")
        ? "Google"
        : f.includes("facebook") || f === "fb"
          ? "Facebook"
          : f.includes("instagram") || f === "ig"
            ? "Instagram"
            : f;
  const place: Record<string, string> = {
    "/": "página inicial",
    "/precos": "preços",
    "/entrar": "entrar",
    "/modelos/folha-de-obra-oficina": "folha de obra",
    "/modelos/ordem-de-reparacao": "ordem de reparação",
    "/modelos/orcamento-oficina": "orçamento",
  };
  const page = place[pathname] ?? (isExamplePath(pathname) ? "oficina de exemplo" : "site");
  return page === source ? source : `${source}, ${page}`;
}

/**
 * Acrescenta "(etiqueta)" ao texto do WhatsApp (`text`) ou ao assunto do email (`subject`)
 * de um link wa.me/mailto. Codifica com encodeURIComponent (o "+" de URLSearchParams
 * aparece literal em alguns clientes de email).
 */
export function withContactTag(href: string, tag: string): string {
  const [base, query = ""] = href.split("?");
  const params = new URLSearchParams(query);
  const key = href.startsWith("mailto:") ? "subject" : "text";
  const current = params.get(key) ?? "";
  params.delete(key);
  const value = current ? `${current} (${tag})` : `(${tag})`;
  const rest = [...params].map(([k, v]) => `${k}=${encodeURIComponent(v)}`);
  return `${base}?${[`${key}=${encodeURIComponent(value)}`, ...rest].join("&")}`;
}

/** Partilhar um texto no WhatsApp escolhendo o contacto (não abre a conversa com a DriveCell). */
export function whatsappShareUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

/** Perfis públicos nas redes sociais (rodapé e dados estruturados). */
export const SOCIAL_LINKS = {
  instagram: "https://www.instagram.com/drivecell.pt/",
  facebook: "https://www.facebook.com/profile.php?id=61594923510482",
} as const;

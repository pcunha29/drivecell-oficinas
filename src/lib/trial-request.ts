/**
 * Pedido dos dias grátis: o que se pede, como se confirma e que mensagens de erro aparecem.
 * As mesmas regras servem no browser e no servidor (rota /api/pedido).
 */

export const TRIAL_CHANNELS = ["whatsapp", "chamada", "email"] as const;
export type TrialChannel = (typeof TRIAL_CHANNELS)[number];

/** Onde estava o formulário: o botão que abriu a janela, ou o bloco de contacto. */
export const TRIAL_ORIGINS = ["cabecalho", "hero", "precos", "perguntas", "exemplo", "bloco-contacto"] as const;
export type TrialOrigin = (typeof TRIAL_ORIGINS)[number];

/** Nome do canal como se lê: botões, mensagem final e administração. */
export const CHANNEL_LABEL: Record<TrialChannel, string> = {
  whatsapp: "WhatsApp",
  chamada: "Chamada",
  email: "Email",
};

export const MAX_WORKSHOP_NAME = 120;
const MAX_EMAIL = 254;

/** O campo do contacto é só um, mas nas estatísticas convém saber qual dos dois falhou. */
export type TrialField = "oficina" | "canal" | "telefone" | "email";

export type TrialRequest = {
  oficina: string;
  canal: TrialChannel;
  /** Telefone com indicativo e sem espaços (+351912345678), ou email em minúsculas. */
  contacto: string;
};

/**
 * Telefone como as pessoas o escrevem → formato internacional sem espaços, ou null se não puder ser um número.
 * Sem indicativo tem de ser português: 9 algarismos, telemóvel (91, 92, 93, 96), fixo (2) ou número de internet (3).
 */
export function parsePhone(raw: string): string | null {
  // Os contactos copiados do telemóvel trazem caracteres invisíveis. "(0)" é o zero que não se marca de fora.
  const value = raw.replace(/\(0\)/g, "").replace(/[\s\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF().\-\u2010-\u2015/]/g, "");
  const international = value.replace(/^00/, "+");
  if (!/^\+?\d+$/.test(international)) return null;

  const portuguese = international.match(/^(?:\+?351)?((?:9[1236]|[23]\d)\d{7})$/);
  if (portuguese) return `+351${portuguese[1]}`;
  if (international.startsWith("+351")) return null;
  // Norma E.164: indicativo que não começa por zero, 15 algarismos no máximo.
  return /^\+[1-9]\d{7,14}$/.test(international) ? international : null;
}

/** Email em minúsculas e sem espaços à volta, ou null. Só trava o que não pode ser um endereço. */
export function parseEmail(raw: string): string | null {
  const value = raw.trim().toLowerCase();
  if (value.length > MAX_EMAIL) return null;
  const match = value.match(/^([a-z0-9!#$%&'*+/=?^_`{|}~.-]{1,64})@((?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63})$/);
  if (!match || /^\.|\.\.|\.$/.test(match[1])) return null;
  return value;
}

/** Nome da oficina numa só linha e sem espaços a mais, ou null se ficar vazio. */
export function parseWorkshopName(raw: string): string | null {
  const value = raw.replace(/[\u0000-\u001F\u007F\s]+/g, " ").trim().slice(0, MAX_WORKSHOP_NAME).trim();
  return value || null;
}

export function isTrialChannel(value: unknown): value is TrialChannel {
  return TRIAL_CHANNELS.includes(value as TrialChannel);
}

export type TrialCheck = { ok: true; request: TrialRequest } | { ok: false; errors: TrialField[] };

/** Confirma o pedido inteiro; os erros vêm pela ordem em que os campos aparecem. */
export function checkTrialRequest(input: { oficina?: unknown; canal?: unknown; contacto?: unknown }): TrialCheck {
  const text = (value: unknown) => (typeof value === "string" ? value : "");
  const errors: TrialField[] = [];

  const oficina = parseWorkshopName(text(input.oficina));
  if (!oficina) errors.push("oficina");

  const canal = isTrialChannel(input.canal) ? input.canal : null;
  if (!canal) errors.push("canal");

  const raw = text(input.contacto);
  const contacto = canal && (canal === "email" ? parseEmail(raw) : parsePhone(raw));
  if (canal && !contacto) errors.push(canal === "email" ? "email" : "telefone");

  return oficina && canal && contacto ? { ok: true, request: { oficina, canal, contacto } } : { ok: false, errors };
}

/** Mensagem por baixo do campo. `empty`: a pessoa ainda não escreveu nada. */
export function trialErrorText(field: TrialField, empty: boolean): string {
  switch (field) {
    case "oficina":
      return "Escreve o nome da oficina.";
    case "canal":
      return "Escolhe como preferes que te contactemos.";
    case "telefone":
      return empty
        ? "Escreve o teu telemóvel."
        : "Este número não parece certo. Se não for português, começa pelo indicativo, por exemplo +34.";
    case "email":
      return empty ? "Escreve o teu email." : "Este email não parece certo. Confirma o que está antes e depois do @.";
  }
}

/** "+351912345678" → "912 345 678"; números de outros países ficam como estão. */
export function formatPhone(phone: string): string {
  const portuguese = phone.match(/^\+351(\d{3})(\d{3})(\d{3})$/);
  return portuguese ? portuguese.slice(1).join("\u00A0") : phone;
}

import { SITE_URL } from "./site";

/**
 * Aviso no Telegram do Pedro quando entra um pedido dos dias grátis. Só no servidor.
 * Precisa de TELEGRAM_BOT_TOKEN e TELEGRAM_CHAT_ID (ver scripts/ligar-telegram.mjs). Sem elas, o pedido fica guardado
 * na mesma e a administração diz que o aviso está desligado.
 */
const config = () => {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chat = process.env.TELEGRAM_CHAT_ID?.trim();
  return token && chat ? { token, chat } : null;
};

export const telegramIsOn = () => config() !== null;

/** Nunca leva o nome da oficina nem o contacto: o Telegram não é sítio para dados de quem pede. */
export const TRIAL_ALERT = `Novo pedido dos 30 dias grátis. Responde em 24 horas: ${SITE_URL}/admin/site`;

const TIMEOUT_MS = 5_000;

/** Envia o aviso e tenta uma segunda vez se falhar. Nunca lança erro: o pedido já está guardado. */
export async function sendTrialAlert(): Promise<boolean> {
  const to = config();
  if (!to) {
    console.warn("[telegram] aviso desligado: faltam TELEGRAM_BOT_TOKEN e TELEGRAM_CHAT_ID");
    return false;
  }
  let reason = "";
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const response = await fetch(`https://api.telegram.org/bot${to.token}/sendMessage`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ chat_id: to.chat, text: TRIAL_ALERT, link_preview_options: { is_disabled: true } }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (response.ok) return true;
      reason = `resposta ${response.status}`;
    } catch (error) {
      // Só o tipo do erro: a mensagem podia trazer o endereço, que tem a chave.
      reason = error instanceof Error ? error.name : "erro desconhecido";
    }
  }
  console.error("[telegram] o aviso não saiu:", reason);
  return false;
}

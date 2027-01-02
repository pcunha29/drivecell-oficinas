// Liga o aviso dos pedidos dos 30 dias grátis ao Telegram. Corre no Terminal: node scripts/ligar-telegram.mjs
//
// Antes: no Telegram, fala com o @BotFather, escreve /newbot e guarda a chave que ele dá. Depois abre a conversa com o
// bot novo e manda-lhe "olá" (ou junta-o a um grupo, para avisar mais do que uma pessoa).
//
// A chave não aparece no ecrã nem fica guardada em lado nenhum. No fim, diz o que pôr na Vercel e manda um aviso de teste.
import { createInterface } from "node:readline";

function perguntar(texto, escondido = false) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
    rl.question(texto, (resposta) => {
      rl.close();
      if (escondido) process.stdout.write("\n");
      resolve(resposta.trim());
    });
    if (escondido) rl._writeToOutput = () => {};
  });
}

async function telegram(chave, metodo, corpo = {}) {
  let resposta;
  try {
    resposta = await fetch(`https://api.telegram.org/bot${chave}/${metodo}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(corpo),
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new Error("Não consegui falar com o Telegram. Confirma a internet e tenta outra vez.");
  }
  if (resposta.status === 401 || resposta.status === 404) throw new Error("O Telegram não reconhece esta chave. Copia-a outra vez do @BotFather.");
  const dados = await resposta.json();
  if (!dados.ok) throw new Error(`O Telegram recusou: ${dados.description}`);
  return dados.result;
}

try {
  const chave = await perguntar("Cola a chave do bot (não aparece no ecrã) e carrega em Enter: ", true);
  if (!/^\d+:[\w-]{30,}$/.test(chave)) throw new Error("Isto não parece uma chave do @BotFather. Tem números, dois pontos e letras.");
  const bot = await telegram(chave, "getMe");
  const conversas = new Map();
  for (const u of await telegram(chave, "getUpdates")) {
    const chat = (u.message ?? u.my_chat_member)?.chat;
    if (chat) conversas.set(chat.id, chat.title ?? [chat.first_name, chat.last_name].filter(Boolean).join(" "));
  }
  if (!conversas.size) throw new Error(`Ainda ninguém falou com o bot. Abre https://t.me/${bot.username}, manda "olá" e corre isto outra vez.`);

  const lista = [...conversas];
  lista.forEach(([id, nome], i) => console.log(`  ${i + 1}. ${nome} (${id})`));
  const escolha = lista.length === 1 ? 1 : Number(await perguntar("Para qual destas conversas vai o aviso? Número: "));
  const destino = lista[escolha - 1];
  if (!destino) throw new Error("Esse número não está na lista.");

  await telegram(chave, "sendMessage", { chat_id: destino[0], text: "Teste: é aqui que chegam os pedidos dos 30 dias grátis da DriveCell." });
  console.log(`\nMandei um aviso de teste para "${destino[1]}". Se chegou, põe isto na Vercel, só em Production:`);
  console.log("  TELEGRAM_BOT_TOKEN = a chave do bot, marcada como Sensitive");
  console.log(`  TELEGRAM_CHAT_ID   = ${destino[0]}`);
} catch (erro) {
  console.error(`\n${erro.message}`);
  process.exitCode = 1;
}

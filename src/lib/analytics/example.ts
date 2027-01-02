import { track } from "@vercel/analytics";
import { EXAMPLE_PATH, isExampleMode, isExamplePath } from "@/lib/example/mode";
import type { OrderStatus } from "@/types";
import {
  currentAttribution,
  exampleVisit,
  rememberAttribution,
  trackExampleOpen,
  type ExampleOrigin,
} from "./events";

/**
 * O que as pessoas fazem na oficina de exemplo (/exemplo), para o painel da Vercel.
 *
 * - Só em /exemplo: `send` confirma o endereço em cada evento. Em /app há clientes a trabalhar.
 * - Anónimo: os valores saem todos de listas fechadas deste ficheiro. Nunca o que a pessoa escreveu.
 * - O painel não cruza propriedades, por isso cada valor diz tudo sozinho ("em_espera > em_curso").
 *
 * As gravações são medidas em `src/lib/example/repository.ts`; os cliques, janelas e arrastos em
 * `src/components/example/use-example-metrics.ts`, a partir dos atributos data-* dos ecrãs.
 * Mudar um nome ou um valor parte o histórico no painel.
 */

/** O que se faz nas janelas de ordem, marcação, cliente e viatura. */
const RECORD_ACTIONS = [
  "abriu",
  "guardou",
  "eliminou",
  "fechou_sem_mexer",
  "fechou_sem_guardar",
  // Janela em branco, para criar.
  "abriu_para_criar",
  "criou",
  "desistiu_sem_escrever",
  "desistiu_a_meio",
] as const;

const BLOCKS = [
  "resumo",
  "por_cobrar",
  "abaixo_custo",
  "lucro_mes",
  "faturado_mes",
  "evolucao",
  "tempo_oficina",
  "margem_ordem",
  "top_clientes",
] as const;

/** Evento `exemplo_<chave>` e os valores possíveis da propriedade `acao`. */
export const EXAMPLE_ACTIONS = {
  ordem: [
    ...RECORD_ACTIONS,
    "mudou_estado",
    "marcou_pago",
    "desmarcou_pago",
    "adicionou_nota",
    "apagou_nota",
    "adicionou_linha",
    "removeu_linha",
    "chegada_rapida",
    // Cliente e viatura criados na própria ordem.
    "novo_cliente",
    "nova_viatura",
    "voltou_a_lista",
    "usou_cliente_repetido",
    "usou_viatura_repetida",
    "mudou_de_dono",
  ],
  marcacao: RECORD_ACTIONS,
  cliente: RECORD_ACTIONS,
  viatura: [...RECORD_ACTIONS, "abriu_ordem_do_historico"],
  calendario: [
    "semana_anterior",
    "semana_seguinte",
    "dia_anterior",
    "dia_seguinte",
    "hoje",
    "escolheu_dia",
    "vista_semana",
    "vista_dia",
    "horario_livre",
    "semana_novo",
  ],
  faturacao: [
    "ano",
    "mes",
    "personalizar",
    "repor_blocos",
    ...BLOCKS.map((block) => `mostrou_${block}` as const),
    ...BLOCKS.map((block) => `escondeu_${block}` as const),
    "ordenou_margens",
    "viu_todas_as_ordens",
    "clientes_por_faturado",
    "clientes_por_margem",
  ],
  opcoes: [
    "abriu_menu",
    "definicoes",
    "ligou_custos",
    "desligou_custos",
    "mostrou_precos",
    "escondeu_precos",
    "tema_claro",
    "tema_escuro",
    "recomecou",
  ],
} as const;

type Area = keyof typeof EXAMPLE_ACTIONS;
type Action<A extends Area> = (typeof EXAMPLE_ACTIONS)[A][number];

const STATUS: Record<OrderStatus, string> = {
  waiting: "em_espera",
  in_progress: "em_curso",
  done: "concluida",
  delivered: "entregue",
};

// ---------------------------------------------------------------------------
// Envio e limites
// ---------------------------------------------------------------------------

/** O mesmo evento com os mesmos valores, no máximo 10 vezes por visita. */
export const MAX_SAME_EVENT = 10;
/** E 80 eventos ao todo; só a volta ao site e o pedido dos 30 dias passam este limite. */
export const MAX_EVENTS = 80;

const newVisit = () => ({
  start: Date.now(),
  sent: new Map<string, number>(),
  total: 0,
  /** O que já fez, para o resumo que acompanha o pedido dos 30 dias. */
  did: new Set<string>(),
  moves: 0,
  windows: new Set<ExampleWindow>(),
});
let visit = newVisit();

/** Recomeça a contagem (testes). */
export function resetExampleMetrics() {
  visit = newVisit();
  exampleVisit.state = "nao";
  exampleVisit.countedByClick = false;
}

/**
 * Ao carregar a página, a fila da Vercel (`window.va`) só existe depois de o <SiteAnalytics> arrancar;
 * sem ela o evento perdia-se. Desiste ao fim de 10 segundos.
 */
function whenReady(run: () => void, tries = 100) {
  if (window.va) run();
  else if (tries > 0) window.setTimeout(() => whenReady(run, tries - 1), 100);
}

function send(name: string, props: Record<string, string>, always = false) {
  try {
    if (!isExampleMode()) return;
    const key = JSON.stringify([name, props]);
    const same = visit.sent.get(key) ?? 0;
    if (same >= MAX_SAME_EVENT || (visit.total >= MAX_EVENTS && !always)) return;
    visit.sent.set(key, same + 1);
    visit.total += 1;
    whenReady(() => track(name, props));
  } catch {
    // Analytics nunca pode partir a página.
  }
}

/** Uma ação da lista fechada: `exemplo_<area>` com `acao`. */
export function trackExampleAction<A extends Area>(area: A, action: Action<A>, extra?: { percurso: string }) {
  visit.did.add(`${area}:${action}`);
  send(`exemplo_${area}`, { acao: action, ...extra });
}

// ---------------------------------------------------------------------------
// Entrada, ecrãs e saída
// ---------------------------------------------------------------------------

/** O documento foi aberto em /exemplo por alguém que acabou de chegar (e não ao recarregar, recuar ou recomeçar). */
function arrivedNow(): ExampleOrigin | null {
  const [load] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  // O separador abriu noutra página do site e veio para aqui sem passar pelo botão.
  if (load && !isExamplePath(new URL(load.name).pathname)) return "site";
  if (load?.type === "reload" || load?.type === "back_forward") return null;
  const from = document.referrer ? new URL(document.referrer) : null;
  if (from?.host !== window.location.host) return "link_direto";
  return isExamplePath(from.pathname) ? null : "site";
}

/** Ao abrir /exemplo: conta quem chegou sem passar pelo botão do site, uma vez por visita. */
export function trackExampleEntry() {
  try {
    if (!isExampleMode()) return;
    const known = exampleVisit.countedByClick || exampleVisit.state !== "nao";
    exampleVisit.countedByClick = false;
    if (exampleVisit.state === "nao") {
      exampleVisit.state = "abriu";
      visit.start = Date.now();
    }
    if (known) return;
    const origin = arrivedNow();
    if (!origin) return;
    // O <SiteAnalytics> também a guarda, mas só depois de este ecrã arrancar.
    rememberAttribution();
    whenReady(() => trackExampleOpen(origin));
  } catch {
    // idem
  }
}

export function exampleScreen(pathname: string): string {
  const [screen, detail] = pathname.slice(EXAMPLE_PATH.length + 1).split("/");
  if (!screen) return "quadro";
  if (screen === "clientes" && detail) return "ficha_de_cliente";
  return ["marcacoes", "clientes", "viaturas", "faturacao"].includes(screen) ? screen : "outro";
}

/** Cada ecrã conta uma vez por visita: as repetições já estão nas páginas vistas da Vercel. */
export function trackExampleScreen(pathname: string) {
  if (!isExamplePath(pathname)) return;
  once("ecra", exampleScreen(pathname));
}

/** Só que pesquisou, uma vez por ecrã. Nunca o que escreveu. */
export function trackExampleSearch() {
  if (isExampleMode()) once("pesquisa", exampleScreen(window.location.pathname));
}

function once(event: "ecra" | "pesquisa", screen: string) {
  const key = `${event}:${screen}`;
  if (visit.did.has(key)) return;
  visit.did.add(key);
  send(`exemplo_${event}`, { ecra: screen });
}

function timeSpent(): string {
  const minutes = (Date.now() - visit.start) / 60_000;
  if (minutes < 1) return "menos_de_1_min";
  if (minutes < 3) return "1_a_3_min";
  if (minutes < 10) return "3_a_10_min";
  return "mais_de_10_min";
}

/**
 * O que a pessoa fez até aqui, em sim/não. O painel não mostra o percurso de cada visitante, por isso é o
 * próprio evento de saída que leva o resumo: vê-se o que fizeram os que pediram e os que só voltaram ao site.
 */
function summary(): Record<string, string> {
  const did = (key: string) => (visit.did.has(key) ? "sim" : "nao");
  return {
    mexeu: exampleVisit.state === "mexeu" ? "sim" : "nao",
    arrastou: visit.did.has("arrastou") ? "sim" : "nao",
    abriu_ordem: did("ordem:abriu"),
    criou_ordem: did("ordem:criou"),
    criou_marcacao: did("marcacao:criou"),
    viu_historico: did("viatura:abriu"),
    viu_marcacoes: did("ecra:marcacoes"),
    viu_clientes: did("ecra:clientes"),
    viu_viaturas: did("ecra:viaturas"),
    viu_faturacao: did("ecra:faturacao"),
    tempo: timeSpent(),
    ecra: exampleScreen(window.location.pathname),
    fonte: currentAttribution().fonte,
  };
}

// ---------------------------------------------------------------------------
// Cliques (atributo data-medir)
// ---------------------------------------------------------------------------

/**
 * Clique (ou escolha numa lista) num elemento com `data-medir`: "<area>:<acao>", ou uma das saídas,
 * "voltar_ao_site:<onde>" e "pedir_dias". O que não estiver nas listas é ignorado.
 */
export function trackExampleClick(value: string, href = "") {
  try {
    if (value === "pedir_dias") {
      // "contacto": o formulário dos dias grátis, aberto por cima da oficina de exemplo.
      const por = href.startsWith("https://wa.me/") ? "whatsapp" : "contacto";
      return send("exemplo_pedir_dias", { por, ...summary() }, true);
    }
    const [area, action] = value.replaceAll("-", "_").split(":");
    if (area === "voltar_ao_site" && (action === "faixa" || action === "menu")) {
      return send("exemplo_voltar_ao_site", { onde: action, ...summary() }, true);
    }
    const actions: readonly string[] | undefined = Object.hasOwn(EXAMPLE_ACTIONS, area)
      ? EXAMPLE_ACTIONS[area as Area]
      : undefined;
    if (actions?.includes(action)) trackExampleAction(area as Area, action as Action<Area>);
  } catch {
    // idem
  }
}

// ---------------------------------------------------------------------------
// Janelas (atributo data-janela)
// ---------------------------------------------------------------------------

type RecordKind = "ordem" | "marcacao" | "cliente" | "viatura";
const RECORD_KINDS: readonly string[] = ["ordem", "marcacao", "cliente", "viatura"] satisfies RecordKind[];

/** Uma janela aberta: serve para saber se foi fechada com alterações por guardar. */
export type ExampleWindow = {
  kind: RecordKind;
  isNew: boolean;
  /** Mexeu em algum campo. */
  touched: boolean;
  /** Tem uma nota escrita e por adicionar (as notas guardam-se à parte do resto da ordem). */
  draftNote: boolean;
  /** Guardou, criou ou eliminou. */
  done: boolean;
};

export function openExampleWindow(kind: string, isNew: boolean): ExampleWindow | null {
  if (kind === "menu") trackExampleAction("opcoes", "abriu_menu");
  else if (kind === "definicoes") trackExampleAction("opcoes", "definicoes");
  else if (kind === "personalizar") trackExampleAction("faturacao", "personalizar");
  if (!RECORD_KINDS.includes(kind)) return null;
  const opened: ExampleWindow = { kind: kind as RecordKind, isNew, touched: false, draftNote: false, done: false };
  visit.windows.add(opened);
  trackExampleAction(opened.kind, isNew ? "abriu_para_criar" : "abriu");
  return opened;
}

export function closeExampleWindow(closed: ExampleWindow) {
  visit.windows.delete(closed);
  if (closed.done) return;
  const unsaved = closed.touched || closed.draftNote;
  if (closed.isNew) trackExampleAction(closed.kind, unsaved ? "desistiu_a_meio" : "desistiu_sem_escrever");
  else trackExampleAction(closed.kind, unsaved ? "fechou_sem_guardar" : "fechou_sem_mexer");
}

// ---------------------------------------------------------------------------
// Gravações (chamado pelo repositório do exemplo)
// ---------------------------------------------------------------------------

/** Criou, guardou ou eliminou; a janela onde o fez deixa de contar como fechada sem guardar. */
export function trackExampleSave(kind: RecordKind, action: "criou" | "guardou" | "eliminou") {
  for (const opened of visit.windows) if (opened.kind === kind) opened.done = true;
  trackExampleAction(kind, action);
}

type OrderState = { status: OrderStatus; paid: boolean };

export function trackExampleOrderSave(before: OrderState | null, after: OrderState) {
  trackExampleSave("ordem", before ? "guardou" : "criou");
  if (before && before.status !== after.status) {
    trackExampleAction("ordem", "mudou_estado", { percurso: `${STATUS[before.status]} > ${STATUS[after.status]}` });
  }
  if (after.paid !== (before?.paid ?? false)) {
    trackExampleAction("ordem", after.paid ? "marcou_pago" : "desmarcou_pago");
  }
}

export function trackExampleNote(action: "adicionou_nota" | "apagou_nota") {
  if (action === "adicionou_nota") for (const opened of visit.windows) opened.draftNote = false;
  trackExampleAction("ordem", action);
}

// ---------------------------------------------------------------------------
// Arrastar
// ---------------------------------------------------------------------------

/** Largou um carro numa coluna do quadro. */
export function trackExampleMove(from: OrderStatus, to: OrderStatus) {
  visit.moves += 1;
  if (from !== to) visit.did.add("arrastou");
  send("exemplo_arrastou", { percurso: from === to ? "mesma_coluna" : `${STATUS[from]} > ${STATUS[to]}` });
}

/** O que se pode agarrar: a pega do carro, uma linha da ordem, ou o cartão fora da pega (que não arrasta). */
export type DragGrip = "carro" | "linha" | "fora_da_pega";

/** Ao agarrar; devolve o que chamar quando largar depois de ter movido o dedo ou o rato. */
export function startExampleDrag(grip: DragGrip): () => void {
  const movesBefore = visit.moves;
  return () => {
    if (grip === "linha") send("exemplo_arrastou", { percurso: "linha_da_ordem" });
    else if (grip === "fora_da_pega") send("exemplo_arrastou", { percurso: "tentou_fora_da_pega" });
    else {
      // Se o quadro aceitou o carro, a gravação já foi contada em trackExampleMove.
      window.setTimeout(() => {
        if (visit.moves === movesBefore) send("exemplo_arrastou", { percurso: "largou_fora_das_colunas" });
      }, 500);
    }
  };
}

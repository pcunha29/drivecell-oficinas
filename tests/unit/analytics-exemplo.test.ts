import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BILLING_BLOCKS } from "@/components/faturacao/blocks";
import * as metrics from "@/lib/analytics/example";
import { exampleVisit, trackDemoRequest, trackExampleOpen } from "@/lib/analytics/events";
import * as example from "@/lib/example/repository";

const track = vi.hoisted(() => vi.fn());
vi.mock("@vercel/analytics", () => ({ track }));

const HOST = "www.drivecell.pt";
const NOW = new Date(2027, 0, 5, 11, 0);

type Arrival = { referrer?: string; type?: string; opened?: string; search?: string };

/** Um separador aberto em `pathname`, com a fila da Vercel pronta (ou não). */
function goTo(pathname: string, { referrer = "", type = "navigate", opened = pathname, search = "" }: Arrival = {}, va = true) {
  const store = new Map<string, string>();
  vi.stubGlobal("window", {
    location: { pathname, search, host: HOST, hostname: HOST },
    va: va ? vi.fn() : undefined,
    setTimeout: (run: () => void, ms: number) => setTimeout(run, ms),
  });
  vi.stubGlobal("document", { referrer });
  vi.stubGlobal("performance", { getEntriesByType: () => [{ type, name: `https://${HOST}${opened}` }] });
  vi.stubGlobal("sessionStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
  });
}

/** O que foi enviado: [nome, propriedades]. */
const sent = () => track.mock.calls.map(([name, props]) => [name, props]);
/** Só os eventos de uma área, sem o `exemplo_usado`. */
const actions = (name: string) => sent().filter(([n]) => n === name).map(([, props]) => props.acao);

beforeEach(() => {
  track.mockClear();
  metrics.resetExampleMetrics();
  example.resetExample(NOW);
  goTo("/exemplo");
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("só na oficina de exemplo", () => {
  /** Tudo o que este módulo sabe medir. */
  async function everything() {
    metrics.trackExampleEntry();
    metrics.trackExampleScreen(window.location.pathname);
    metrics.trackExampleSearch();
    for (const [area, list] of Object.entries(metrics.EXAMPLE_ACTIONS)) {
      for (const action of list) metrics.trackExampleClick(`${area}:${action}`);
    }
    metrics.trackExampleClick("pedir_dias", "https://wa.me/351913614963");
    metrics.trackExampleClick("voltar_ao_site:faixa");
    for (const kind of ["ordem", "marcacao", "cliente", "viatura", "menu", "definicoes", "personalizar"]) {
      const opened = metrics.openExampleWindow(kind, false);
      if (opened) metrics.closeExampleWindow(opened);
    }
    metrics.trackExampleMove("waiting", "done");
    metrics.trackExampleOrderSave(null, { status: "waiting", paid: true });
    metrics.trackExampleNote("adicionou_nota");
    for (const grip of ["carro", "linha", "fora_da_pega"] as const) metrics.startExampleDrag(grip)();
    await vi.runAllTimersAsync();
  }

  it.each(["/app", "/app/clientes/c-1", "/app/exemplo", "/", "/exemplos"])("em %s não sai nenhum evento", async (path) => {
    vi.useFakeTimers();
    goTo(path);
    await everything();
    expect(track).not.toHaveBeenCalled();
  });

  it("e em /exemplo saem (a prova de que o teste anterior mede alguma coisa)", async () => {
    vi.useFakeTimers();
    await everything();
    expect(new Set(sent().map(([name]) => name)).size).toBeGreaterThan(10);
  });

  const files = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((f) =>
      f.isDirectory() ? files(join(dir, f.name)) : /\.tsx?$/.test(f.name) ? [join(dir, f.name)] : [],
    );
  const using = (text: string) => files("src").filter((f) => readFileSync(f, "utf8").includes(text)).sort();

  it("quem ouve a página só é ligado em /exemplo, e os ecrãs da app não chamam as estatísticas", () => {
    expect(using("useExampleMetrics")).toEqual([
      "src/components/example/example-shell.tsx",
      "src/components/example/use-example-metrics.ts",
    ]);
    expect(using("components/example/example-shell")).toEqual(["src/app/exemplo/layout.tsx"]);
    expect(using("@/lib/analytics/example")).toEqual([
      "src/components/example/use-example-metrics.ts",
      "src/lib/example/repository.ts",
    ]);
    const shared = ["kanban", "calendar", "customers", "vehicles", "faturacao", "layout", "dashboard", "ui"];
    const inApp = [...shared.map((d) => `src/components/${d}`), "src/app/app", "src/stores", "src/lib/repositories"];
    expect(using("@/lib/analytics").filter((f) => inApp.some((dir) => f.startsWith(`${dir}/`)))).toEqual([]);
  });

  it("os atributos dos ecrãs correspondem todos a uma ação da lista", () => {
    const known = Object.entries(metrics.EXAMPLE_ACTIONS).flatMap(([area, list]) => list.map((a) => `${area}:${a}`));
    const all = files("src/components").concat(files("src/app/app")).map((f) => readFileSync(f, "utf8")).join("\n");
    const areas = Object.keys(metrics.EXAMPLE_ACTIONS).join("|");
    const used = [...all.matchAll(new RegExp(`"((?:${areas}):[a-z_]+)"`, "g"))].map((m) => m[1]);
    expect(used.length).toBeGreaterThan(15);
    expect(used.filter((value) => !known.includes(value))).toEqual([]);
    for (const { id } of BILLING_BLOCKS) {
      expect(known).toContain(`faturacao:mostrou_${id.replaceAll("-", "_")}`);
      expect(known).toContain(`faturacao:escondeu_${id.replaceAll("-", "_")}`);
    }
  });
});

describe("entrada", () => {
  it("link do Facebook: conta uma vez, com a fonte e a campanha", () => {
    goTo("/exemplo", { search: "?utm_source=facebook&utm_campaign=redesign" });
    metrics.trackExampleEntry();
    metrics.trackExampleEntry();
    expect(sent()).toEqual([["exemplo_aberto", { origem: "link_direto", fonte: "facebook", campanha: "redesign" }]]);
  });

  it("sem etiqueta, a fonte é o site de onde veio, ou direto", () => {
    goTo("/exemplo", { referrer: "https://l.facebook.com/l.php?u=x" });
    metrics.trackExampleEntry();
    expect(track).toHaveBeenLastCalledWith("exemplo_aberto", { origem: "link_direto", fonte: "l.facebook.com", campanha: "-" });
    metrics.resetExampleMetrics();
    goTo("/exemplo/faturacao");
    metrics.trackExampleEntry();
    expect(track).toHaveBeenLastCalledWith("exemplo_aberto", { origem: "link_direto", fonte: "direto", campanha: "-" });
  });

  it("pelo botão do site conta só o clique, e voltar atrás não conta outra vez", () => {
    goTo("/exemplo", { opened: "/" });
    exampleVisit.countedByClick = true;
    trackExampleOpen("hero");
    metrics.trackExampleEntry();
    metrics.trackExampleEntry();
    expect(sent()).toEqual([["exemplo_aberto", { origem: "hero", fonte: "direto", campanha: "-" }]]);
  });

  it("noutro separador (sem passar pela contagem do botão) conta como vindo do site", () => {
    goTo("/exemplo", { referrer: `https://${HOST}/precos` });
    metrics.trackExampleEntry();
    expect(sent()).toEqual([["exemplo_aberto", { origem: "site", fonte: "direto", campanha: "-" }]]);
  });

  it.each<[string, Arrival]>([
    ["recarregar", { type: "reload", referrer: "https://l.facebook.com/" }],
    ["voltar atrás", { type: "back_forward" }],
    ["recomeçar o exemplo", { referrer: `https://${HOST}/exemplo/clientes` }],
  ])("%s não é uma entrada nova", (_, arrival) => {
    goTo("/exemplo", arrival);
    metrics.trackExampleEntry();
    expect(track).not.toHaveBeenCalled();
  });

  it("espera pela fila da Vercel, e desiste sem erros se ela nunca chegar", async () => {
    vi.useFakeTimers();
    goTo("/exemplo", {}, false);
    metrics.trackExampleEntry();
    await vi.advanceTimersByTimeAsync(300);
    expect(track).not.toHaveBeenCalled();
    window.va = vi.fn();
    await vi.advanceTimersByTimeAsync(100);
    expect(track).toHaveBeenCalledTimes(1);

    track.mockClear();
    metrics.resetExampleMetrics();
    goTo("/exemplo", {}, false);
    metrics.trackExampleEntry();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(vi.getTimerCount()).toBe(0);
    expect(track).not.toHaveBeenCalled();
  });
});

describe("ecrãs e pesquisas", () => {
  it("cada ecrã e cada pesquisa contam uma vez por visita", () => {
    const paths = ["/exemplo", "/exemplo/marcacoes", "/exemplo/clientes", "/exemplo/clientes/c-1", "/exemplo/viaturas", "/exemplo/faturacao"];
    for (const path of [...paths, ...paths]) metrics.trackExampleScreen(path);
    metrics.trackExampleScreen("/");
    expect(sent()).toEqual(
      ["quadro", "marcacoes", "clientes", "ficha_de_cliente", "viaturas", "faturacao"].map((ecra) => ["exemplo_ecra", { ecra }]),
    );
    track.mockClear();
    goTo("/exemplo/viaturas");
    for (let i = 0; i < 20; i++) metrics.trackExampleSearch();
    expect(sent()).toEqual([["exemplo_pesquisa", { ecra: "viaturas" }]]);
  });
});

describe("gravações, pelo repositório", () => {
  const ordem = async () => (await example.fetchOrders()).find((o) => o.status === "waiting" && !o.paid)!;

  it("arrastar diz de que coluna para que coluna", async () => {
    const { id } = await ordem();
    await example.moveOrderStatus(id, "in_progress");
    await example.moveOrderStatus(id, "in_progress");
    await example.moveOrderStatus(id, "delivered");
    expect(sent().filter(([n]) => n === "exemplo_arrastou")).toEqual([
      ["exemplo_arrastou", { percurso: "em_espera > em_curso" }],
      ["exemplo_arrastou", { percurso: "mesma_coluna" }],
      ["exemplo_arrastou", { percurso: "em_curso > entregue" }],
    ]);
    expect(actions("exemplo_ordem")).toEqual([]);
  });

  it("na janela da ordem: criar, guardar, mudar o estado, pago, notas e eliminar", async () => {
    const { id, customerId, vehicleId } = await ordem();
    await example.saveOrder(null, { customerId, vehicleId, description: "Teste", items: [], paid: false });
    await example.saveOrder(id, { description: "Outra" });
    await example.saveOrder(id, { status: "done", paid: true });
    await example.saveOrder(id, { paid: false });
    const note = await example.addOrderNote(id, "nota");
    await example.deleteOrderNote(note.id);
    await example.deleteOrder(id);
    expect(sent().filter(([n]) => n === "exemplo_ordem").map(([, p]) => p)).toEqual([
      { acao: "criou" },
      { acao: "guardou" },
      { acao: "guardou" },
      { acao: "mudou_estado", percurso: "em_espera > concluida" },
      { acao: "marcou_pago" },
      { acao: "guardou" },
      { acao: "desmarcou_pago" },
      { acao: "adicionou_nota" },
      { acao: "apagou_nota" },
      { acao: "eliminou" },
    ]);
  });

  it("marcações, clientes e viaturas: criar, guardar e eliminar; o que é recusado não conta", async () => {
    const [seed] = await example.fetchAppointments("2027-01-04", "2027-01-10");
    const appointment = await example.createAppointment(seed);
    await example.updateAppointment(appointment.id, seed);
    await example.deleteAppointment(appointment.id);
    const customer = await example.createCustomer({ name: "Novo", phone: "", email: "", notes: "" });
    const car = { customerId: customer.id, plate: "AA-12-BC", make: "Seat", model: "Ibiza", year: 2010 };
    await expect(example.createVehicle(car)).rejects.toThrow();
    expect(actions("exemplo_viatura")).toEqual([]);
    const vehicle = await example.createVehicle({ ...car, plate: "ZZ-99-ZZ" });
    await example.updateVehicle(vehicle.id, { year: 2011 });
    await example.deleteVehicle(vehicle.id);
    await example.updateCustomer(customer.id, { name: "Outro" });
    await example.deleteCustomer(customer.id);
    for (const area of ["marcacao", "cliente", "viatura"]) {
      expect(actions(`exemplo_${area}`), area).toEqual(["criou", "guardou", "eliminou"]);
    }
  });

  it("nunca leva o que a pessoa escreveu: todos os valores saem de listas fechadas", async () => {
    const { id, customerId, vehicleId } = await ordem();
    const customer = await example.createCustomer({ name: "Maria Segredo", phone: "910 000 000", email: "maria@segredo.pt", notes: "segredo" });
    await example.createVehicle({ customerId: customer.id, plate: "SG-00-RD", make: "Segredo", model: "Segredo", year: 1999 });
    await example.saveOrder(null, { customerId, vehicleId, description: "segredo", notes: "segredo", items: [{ description: "segredo", quantity: 1, unitPrice: 910 }] });
    await example.addOrderNote(id, "segredo");
    metrics.trackExampleClick("pedir_dias", "https://wa.me/351913614963?text=segredo");
    metrics.trackExampleClick("ordem:segredo");
    metrics.trackExampleClick("segredo:abriu");
    metrics.trackExampleClick("constructor:name");
    metrics.openExampleWindow("segredo", true);
    expect(track.mock.calls.length).toBeGreaterThan(5);
    expect(JSON.stringify(track.mock.calls)).not.toMatch(/segredo|910|SG-00/i);
    for (const [, props] of sent()) {
      expect(Object.keys(props ?? {}).length).toBeLessThanOrEqual(32);
      for (const value of Object.values(props ?? {})) expect(value).toMatch(/^[a-z0-9_.> -]{1,60}$/);
    }
  });
});

describe("janelas", () => {
  const open = (kind: string, isNew: boolean) => metrics.openExampleWindow(kind, isNew)!;

  it("fechar sem mexer é diferente de fechar com alterações por guardar", () => {
    metrics.closeExampleWindow(open("cliente", false));
    const edited = open("cliente", false);
    edited.touched = true;
    metrics.closeExampleWindow(edited);
    metrics.closeExampleWindow(open("cliente", true));
    const half = open("cliente", true);
    half.touched = true;
    metrics.closeExampleWindow(half);
    expect(actions("exemplo_cliente")).toEqual([
      "abriu", "fechou_sem_mexer",
      "abriu", "fechou_sem_guardar",
      "abriu_para_criar", "desistiu_sem_escrever",
      "abriu_para_criar", "desistiu_a_meio",
    ]);
  });

  it("depois de guardar, fechar não conta; a ordem aberta por cima da viatura não conta pela viatura", async () => {
    const [order] = await example.fetchOrders();
    const vehicle = open("viatura", false);
    vehicle.touched = true;
    const onTop = open("ordem", false);
    onTop.touched = true;
    await example.saveOrder(order.id, { description: "Outra" });
    metrics.closeExampleWindow(onTop);
    metrics.closeExampleWindow(vehicle);
    expect(actions("exemplo_ordem")).toEqual(["abriu", "guardou"]);
    expect(actions("exemplo_viatura")).toEqual(["abriu", "fechou_sem_guardar"]);
  });

  it("uma nota escrita e não adicionada conta como não guardada; adicionada, não", async () => {
    const [order] = await example.fetchOrders();
    const draft = open("ordem", false);
    draft.draftNote = true;
    metrics.closeExampleWindow(draft);
    const added = open("ordem", false);
    added.draftNote = true;
    await example.addOrderNote(order.id, "feito");
    metrics.closeExampleWindow(added);
    expect(actions("exemplo_ordem")).toEqual(["abriu", "fechou_sem_guardar", "abriu", "adicionou_nota", "fechou_sem_mexer"]);
  });

  it("menu, definições e personalizar contam só ao abrir", () => {
    expect(metrics.openExampleWindow("menu", false)).toBeNull();
    expect(metrics.openExampleWindow("definicoes", false)).toBeNull();
    expect(metrics.openExampleWindow("personalizar", false)).toBeNull();
    expect(actions("exemplo_opcoes")).toEqual(["abriu_menu", "definicoes"]);
    expect(actions("exemplo_faturacao")).toEqual(["personalizar"]);
  });
});

describe("arrastar sem efeito", () => {
  it("largar fora das colunas só conta se o quadro não aceitou o carro", async () => {
    vi.useFakeTimers();
    metrics.startExampleDrag("carro")();
    await vi.advanceTimersByTimeAsync(600);
    const drop = metrics.startExampleDrag("carro");
    metrics.trackExampleMove("done", "delivered");
    drop();
    await vi.advanceTimersByTimeAsync(600);
    metrics.startExampleDrag("linha")();
    metrics.startExampleDrag("fora_da_pega")();
    expect(sent().map(([, p]) => p.percurso)).toEqual([
      "largou_fora_das_colunas",
      "concluida > entregue",
      "linha_da_ordem",
      "tentou_fora_da_pega",
    ]);
  });
});

describe("saída, com o resumo da visita", () => {
  it("quem pede sem ter mexido em nada", () => {
    metrics.trackExampleEntry();
    metrics.trackExampleScreen("/exemplo");
    track.mockClear();
    metrics.trackExampleClick("pedir_dias", `https://${HOST}/#contacto`);
    expect(sent()).toEqual([
      [
        "exemplo_pedir_dias",
        {
          por: "contacto",
          mexeu: "nao",
          arrastou: "nao",
          abriu_ordem: "nao",
          criou_ordem: "nao",
          criou_marcacao: "nao",
          viu_historico: "nao",
          viu_marcacoes: "nao",
          viu_clientes: "nao",
          viu_viaturas: "nao",
          viu_faturacao: "nao",
          tempo: "menos_de_1_min",
          ecra: "quadro",
          fonte: "direto",
        },
      ],
    ]);
  });

  it("quem mexeu leva o que fez, e o pedido no contacto do site sabe que passou pelo exemplo", async () => {
    vi.useFakeTimers();
    metrics.trackExampleEntry();
    trackDemoRequest("email", "bloco-contacto");
    expect(track).toHaveBeenCalledWith("pedido_demonstracao", { canal: "email", origem: "bloco-contacto", exemplo: "abriu" });
    metrics.trackExampleScreen("/exemplo/marcacoes");
    metrics.openExampleWindow("ordem", false);
    const [order] = await example.fetchOrders();
    await example.moveOrderStatus(order.id, order.status === "done" ? "waiting" : "done");
    vi.setSystemTime(Date.now() + 5 * 60_000);
    metrics.trackExampleClick("pedir_dias", "https://wa.me/351913614963?text=x");
    expect(track.mock.lastCall![1]).toMatchObject({
      por: "whatsapp", mexeu: "sim", arrastou: "sim", abriu_ordem: "sim", criou_ordem: "nao", viu_marcacoes: "sim", tempo: "3_a_10_min",
    });
    metrics.trackExampleClick("voltar_ao_site:menu");
    expect(track.mock.lastCall).toEqual(["exemplo_voltar_ao_site", expect.objectContaining({ onde: "menu", mexeu: "sim" })]);
    trackDemoRequest("whatsapp", "exemplo");
    expect(track).toHaveBeenCalledWith("pedido_demonstracao", { canal: "whatsapp", origem: "exemplo", exemplo: "mexeu" });
  });

  it("quem nunca abriu o exemplo também se distingue", () => {
    trackDemoRequest("whatsapp", "hero");
    expect(track).toHaveBeenCalledWith("pedido_demonstracao", { canal: "whatsapp", origem: "hero", exemplo: "nao" });
  });
});

describe("limites por visita", () => {
  it("o mesmo evento para nas 10 vezes e a visita nos 80, mas o pedido dos 30 dias passa sempre", () => {
    for (let i = 0; i < 50; i++) metrics.trackExampleClick("calendario:semana_seguinte");
    expect(track).toHaveBeenCalledTimes(metrics.MAX_SAME_EVENT);
    for (let i = 0; i < 20; i++) {
      for (const [area, list] of Object.entries(metrics.EXAMPLE_ACTIONS)) {
        for (const action of list) metrics.trackExampleClick(`${area}:${action}`);
      }
    }
    expect(track).toHaveBeenCalledTimes(metrics.MAX_EVENTS);
    metrics.trackExampleClick("pedir_dias", "https://wa.me/351913614963");
    expect(track.mock.lastCall![0]).toBe("exemplo_pedir_dias");
  });

  it("se o Analytics falhar, a oficina de exemplo continua a funcionar", async () => {
    track.mockImplementation(() => {
      throw new Error("bloqueado");
    });
    try {
      metrics.trackExampleEntry();
      metrics.trackExampleScreen("/exemplo");
      metrics.trackExampleClick("pedir_dias");
      const customer = await example.createCustomer({ name: "Novo", phone: "", email: "", notes: "" });
      expect(customer.slug).toBe("c-9");
    } finally {
      track.mockReset();
    }
  });
});

/**
 * Stories para os destaques do Instagram ("O que fazemos", "Porquê nós", "Preço") e as 3 capas redondas.
 *
 * Porquê: as stories soltas só chegam a quem já segue (~25 vistas), mas os destaques ficam no perfil,
 * logo abaixo da bio, e respondem a quem chega pelo envelope ou pelo Google.
 *
 * Uso (a partir da raiz do repositório; precisa do ffmpeg e dos vídeos em arranque/):
 *   node marketing/redes-sociais/gerar-posts.mjs          # se ainda não existirem os vídeos em arranque/
 *   node marketing/redes-sociais/gerar-destaques.mjs
 *
 * Saída em marketing/redes-sociais/destaques/:
 *   1-o-que-fazemos-*.png|mp4, 2-porque-nos-*.png, 3-preco-*.png   → stories 1080×1920, pela ordem de publicação
 *   capa-o-que-fazemos.png, capa-porque-nos.png, capa-preco.png    → capas 1080×1080 (o Instagram corta em círculo)
 *
 * Zonas seguras: o essencial fica entre y≈240 e y≈1550 (em cima o Instagram mostra a barra de progresso
 * e o nome; em baixo, a caixa de resposta). Textos em "você", sem travessões, sem referências regionais
 * e só com funcionalidades que existem na app.
 */
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, "../..");
const CLIPS = join(HERE, "arranque");
const OUT = join(HERE, "destaques");
const BUILD = join(HERE, ".build-destaques");
const require = createRequire(join(REPO, "package.json"));
const { chromium } = require("playwright");

const W = 1080;
const H = 1920;
const PHONE = "913 614 963";

const logo = (name) =>
  "data:image/png;base64," + readFileSync(join(REPO, "public/logos", name)).toString("base64");
const LOGO_COLOR = logo("logo-full-color.png");
const LOGO_WHITE = logo("logo-full-white.png");

const CHECK = (stroke) =>
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23${stroke}' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12l5 5L20 7'/%3E%3C/svg%3E")`;

const CSS = `
* { box-sizing: border-box; margin: 0; padding: 0; }
:root { --night: #0d2c4a; --gold: #b18d56; --gold-soft: #d4b47e; --cream: #f4f1ea; --ink: #0f1d2b; --ink2: #3a4654; --line: #ddd5c6; }
html, body { width: ${W}px; height: ${H}px; overflow: hidden; }
body { font-family: Geist, Inter, Arial, sans-serif; color: var(--ink); -webkit-font-smoothing: antialiased; }
.story { width: ${W}px; height: ${H}px; position: relative; overflow: hidden; display: flex; flex-direction: column; justify-content: center; padding: 300px 90px 400px; }
.light { background: var(--cream); }
.dark { background: radial-gradient(ellipse 90% 60% at 50% 40%, #16406b 0%, #0d2c4a 60%, #081d33 100%); color: #fff; }
.serif { font-family: "Instrument Serif", Georgia, serif; font-weight: 400; letter-spacing: -0.01em; }
em { font-style: italic; color: var(--gold); }
.dark em { color: var(--gold-soft); }
.brand { position: absolute; top: 250px; left: 90px; display: flex; align-items: center; gap: 16px; }
.brand img { height: 50px; width: auto; }
.brand span { font-size: 22px; font-weight: 600; letter-spacing: 0.2em; text-transform: uppercase; color: var(--gold); }
.count { position: absolute; top: 262px; right: 90px; font-size: 26px; font-weight: 600; letter-spacing: 0.1em; color: var(--gold); }
.dark .count { color: var(--gold-soft); }
.kicker { font-size: 28px; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: var(--gold); }
.dark .kicker { color: var(--gold-soft); }
h1 { font-size: 132px; line-height: 0.96; color: var(--night); margin-top: 26px; }
.dark h1 { color: #fff; }
h1.xl { font-size: 158px; }
.sub { font-size: 44px; line-height: 1.38; color: var(--ink2); margin-top: 44px; }
.dark .sub { color: #cfd8e2; }
.sub b { color: var(--night); font-weight: 600; }
.dark .sub b { color: #fff; }
.bar { width: 130px; height: 7px; background: var(--gold); margin-top: 56px; }

.ticks { list-style: none; display: flex; flex-direction: column; gap: 38px; margin-top: 60px; }
.ticks li { display: flex; align-items: flex-start; gap: 26px; font-size: 46px; line-height: 1.25; font-weight: 600; color: var(--night); }
.dark .ticks li { color: #fff; }
.ticks li::before { content: ""; flex: none; width: 56px; height: 56px; border-radius: 50%; background: var(--gold) ${CHECK("0d2c4a")} center/60% no-repeat; }
.ticks li small { display: block; font-size: 33px; font-weight: 400; color: var(--ink2); margin-top: 6px; }
.dark .ticks li small { color: #aebbc9; }

.panel { background: #fff; border: 2px solid var(--line); border-radius: 24px; box-shadow: 0 12px 34px rgba(13,44,74,0.10); color: var(--ink); }
.compare { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; margin-top: 64px; }
.compare .box { border-radius: 24px; padding: 36px 32px; }
.compare h3 { font-size: 38px; margin-bottom: 22px; }
.compare ul { list-style: none; display: flex; flex-direction: column; gap: 18px; font-size: 34px; line-height: 1.3; }
.compare .us { background: var(--night); color: #fff; }
.compare .us h3 { color: var(--gold-soft); }
.compare .them { border: 3px dashed #c9bfae; color: var(--ink2); }
.compare .them h3 { color: var(--night); }

.board { margin-top: 60px; padding: 34px; }
.board .row { display: flex; justify-content: space-between; align-items: center; padding: 24px 0; border-bottom: 1px solid #eee8dc; font-size: 34px; }
.board .row:last-child { border-bottom: 0; }
.board .plate { font-weight: 700; letter-spacing: 0.05em; color: var(--night); }
.board .st { font-size: 26px; font-weight: 600; padding: 8px 18px; border-radius: 999px; }
.st.ready { background: #e3f1e6; color: #2d6a3e; }
.st.prog { background: #fbf0dc; color: #8a5a12; }
.board .v { font-weight: 700; color: var(--night); }
.total { display: flex; justify-content: space-between; align-items: baseline; margin-top: 26px; padding: 30px 34px; border-radius: 24px; background: var(--night); color: #fff; }
.total span { font-size: 32px; color: #cfd8e2; }
.total b { font-size: 64px; color: var(--gold-soft); }

.price { display: flex; align-items: baseline; gap: 22px; margin-top: 30px; }
.price b { font-size: 220px; line-height: 1; font-weight: 700; letter-spacing: -0.03em; }
.price span { font-size: 48px; color: #cfd8e2; }
.price-alt { font-size: 38px; color: #aebbc9; margin-top: 14px; }

.steps { list-style: none; display: flex; flex-direction: column; gap: 28px; margin-top: 64px; }
.steps li { display: flex; gap: 30px; align-items: flex-start; background: rgba(255,255,255,0.07); border: 2px solid rgba(255,255,255,0.14); border-radius: 24px; padding: 40px 36px; }
.steps b { flex: none; display: grid; place-items: center; width: 80px; height: 80px; border-radius: 50%; background: var(--gold); color: var(--night); font-size: 40px; }
.steps p { font-size: 44px; line-height: 1.25; font-weight: 600; }
.steps p small { display: block; font-size: 33px; font-weight: 400; color: #aebbc9; margin-top: 8px; }

.pill { align-self: flex-start; margin-top: 70px; background: var(--gold); color: var(--night); font-size: 46px; font-weight: 700; padding: 34px 52px; border-radius: 999px; }
.contact { margin-top: 60px; padding-top: 44px; border-top: 2px solid rgba(255,255,255,0.18); }
.contact span { display: block; font-size: 32px; color: #aebbc9; }
.contact strong { display: block; font-size: 108px; font-weight: 700; letter-spacing: 0.01em; margin-top: 8px; }
.contact .site { margin-top: 28px; font-size: 40px; color: var(--gold-soft); font-weight: 600; }

/* fundo dos vídeos: o clip (1000×1250) é colocado por cima pelo ffmpeg em x=40, y=240 */
.clipbg { padding: 0; }
.clipbg .label { position: absolute; left: 90px; right: 90px; top: 1512px; display: flex; justify-content: space-between; align-items: center; }
.clipbg .label span { font-size: 32px; font-weight: 600; color: #fff; }
.clipbg .label small { font-size: 30px; font-weight: 600; color: var(--gold-soft); }

/* capas (1080×1080) */
.cover { width: 1080px; height: 1080px; display: grid; place-items: center; background: radial-gradient(circle at 50% 42%, #16406b 0%, #0d2c4a 62%, #081d33 100%); }
.cover svg { width: 430px; height: 430px; }
`;

const page = (body, w = W, h = H) =>
  `<!doctype html><html lang="pt-PT"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">
<style>${CSS} html, body { width: ${w}px; height: ${h}px; }</style></head><body>${body}</body></html>`;

const brand = (white = false) =>
  `<div class="brand"><img src="${white ? LOGO_WHITE : LOGO_COLOR}" alt="DriveCell"><span>Oficinas</span></div>`;
const story = (bg, count, inner) =>
  `<div class="story ${bg}">${brand(bg === "dark")}${count ? `<div class="count">${count}</div>` : ""}${inner}</div>`;

// ---------- 1 · O que fazemos ----------
const STATIC = [
  {
    file: "1-o-que-fazemos-01.png",
    html: story("dark", "", `
      <div class="kicker">O que fazemos</div>
      <h1 class="serif xl">Um programa simples <em>para gerir a oficina.</em></h1>
      <p class="sub">Os carros, as ordens de reparação, as marcações e o que está por cobrar, <b>no telemóvel ou no computador, sem instalar nada.</b></p>
      <div class="bar"></div>`),
  },
  {
    file: "1-o-que-fazemos-06-por-cobrar.png",
    html: story("light", "", `
      <div class="kicker">Num relance</div>
      <h1 class="serif">Que carros estão prontos? <em>Quanto tem por cobrar?</em></h1>
      <div class="panel board">
        <div class="row"><span class="plate">45-QX-82</span><span class="st ready">Pronto</span><span class="v">145,50 €</span></div>
        <div class="row"><span class="plate">AX-24-PL</span><span class="st prog">Em curso</span><span class="v">334,25 €</span></div>
        <div class="row"><span class="plate">71-LM-09</span><span class="st ready">Pronto</span><span class="v">98,00 €</span></div>
      </div>
      <div class="total"><span>Por cobrar</span><b>577,75 €</b></div>`),
  },
  // ---------- 2 · Porquê nós ----------
  {
    file: "2-porque-nos-01.png",
    html: story("light", "1 / 4", `
      <div class="kicker">Porquê nós</div>
      <h1 class="serif xl">Não muda <em>a&nbsp;faturação.</em></h1>
      <p class="sub">O DriveCell <b>não passa faturas.</b> Funciona ao lado do programa que já usa.</p>
      <div class="compare">
        <div class="box us"><h3>DriveCell</h3><ul><li>Quadro dos carros</li><li>Ordens e marcações</li><li>Por cobrar</li></ul></div>
        <div class="box them"><h3>O seu programa</h3><ul><li>Faturas</li><li>Contabilidade</li><li>Fica como está</li></ul></div>
      </div>`),
  },
  {
    file: "2-porque-nos-02.png",
    html: story("dark", "2 / 4", `
      <div class="kicker">Porquê nós</div>
      <h1 class="serif xl">Nós tratamos <em>do arranque.</em></h1>
      <ul class="ticks">
        <li><span>Passamos os seus dados<small>clientes e viaturas, de um Excel ou de outro programa</small></span></li>
        <li><span>Ensinamos a equipa<small>na oficina ou à distância</small></span></li>
        <li><span>Sem custo de entrada<small>está tudo incluído</small></span></li>
      </ul>`),
  },
  {
    file: "2-porque-nos-03.png",
    html: story("light", "3 / 4", `
      <div class="kicker">Porquê nós</div>
      <h1 class="serif xl">Os dados são <em>seus.</em></h1>
      <ul class="ticks">
        <li><span>Exporta quando quiser<small>clientes, viaturas e ordens, em ficheiros que abrem no Excel</small></span></li>
        <li><span>Se sair, não perde nada<small>a conta fica 90 dias só para consulta</small></span></li>
        <li><span>Cada pessoa com o seu acesso<small>e cada oficina só vê os seus dados</small></span></li>
      </ul>`),
  },
  {
    file: "2-porque-nos-04.png",
    html: story("dark", "4 / 4", `
      <div class="kicker">Porquê nós</div>
      <h1 class="serif xl">Responde uma pessoa, <em>não um robô.</em></h1>
      <p class="sub">Uma equipa portuguesa que fez o DriveCell <b>a pensar nas oficinas independentes.</b> Mande uma mensagem ou ligue.</p>
      <div class="bar"></div>`),
  },
  // ---------- 3 · Preço ----------
  {
    file: "3-preco-01.png",
    html: story("dark", "1 / 3", `
      <div class="kicker">Quanto custa?</div>
      <div class="price"><b>39 €</b><span>por mês</span></div>
      <p class="price-alt">ou 349 € por ano · IVA incluído</p>
      <ul class="ticks">
        <li><span>30 dias grátis<small>com os dados da sua oficina, sem cartão</small></span></li>
        <li><span>Nós passamos os seus dados<small>clientes e viaturas, de um Excel ou de outro programa</small></span></li>
        <li><span>Sem fidelização<small>cancela quando quiser</small></span></li>
        <li><span>Sem custo de entrada<small>criar a conta e ensinar a equipa está incluído</small></span></li>
      </ul>`),
  },
  {
    file: "3-preco-02.png",
    html: story("dark", "2 / 3", `
      <div class="kicker">Como começar</div>
      <h1 class="serif">Começar é <em>simples.</em></h1>
      <ol class="steps">
        <li><b>1</b><p>Mande-nos uma mensagem<small>marcamos uma demonstração de 15 minutos</small></p></li>
        <li><b>2</b><p>Nós preparamos tudo<small>passamos os seus clientes e viaturas e ensinamos a equipa</small></p></li>
        <li><b>3</b><p>Use 30 dias grátis<small>sem cartão; no fim, decide se continua</small></p></li>
      </ol>`),
  },
  {
    file: "3-preco-03.png",
    html: story("dark", "3 / 3", `
      <div class="kicker">Fale connosco</div>
      <h1 class="serif xl">Quer ver <em>com os seus dados?</em></h1>
      <div class="pill">Mande-nos uma mensagem</div>
      <div class="contact"><span>WhatsApp ou chamada</span><strong>${PHONE}</strong><div class="site">drivecell.pt</div></div>`),
  },
];

// Vídeos: clip de arranque (1080×1350, já com título e passo) reduzido para 1000×1250 sobre fundo escuro.
const VIDEOS = [
  { file: "1-o-que-fazemos-02-marcar.mp4", clip: "3-marcacao.mp4", label: "1 de 4 · Marcar" },
  { file: "1-o-que-fazemos-03-cliente.mp4", clip: "4-cliente.mp4", label: "2 de 4 · Registar o cliente", speed: 1.32 },
  { file: "1-o-que-fazemos-04-ordem.mp4", clip: "5-ordem.mp4", label: "3 de 4 · Fazer a ordem", speed: 1.34 },
  { file: "1-o-que-fazemos-05-entregar.mp4", clip: "6-entregue.mp4", label: "4 de 4 · Entregar o carro", hold: 2.2 },
];

// Capas: ícones de linha dourada, dentro do centro (o círculo corta os cantos).
const ICON = (paths) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="#d4b47e" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
const COVERS = [
  { // quadro com cartões (o quadro dos carros)
    file: "capa-o-que-fazemos.png",
    svg: ICON(`<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16"/><rect x="4.6" y="6.5" width="2.8" height="2.6" rx=".6"/><rect x="4.6" y="10.6" width="2.8" height="2.6" rx=".6"/><rect x="10.6" y="6.5" width="2.8" height="2.6" rx=".6"/><rect x="16.6" y="6.5" width="2.8" height="2.6" rx=".6"/><rect x="16.6" y="10.6" width="2.8" height="2.6" rx=".6"/><rect x="16.6" y="14.7" width="2.8" height="2.6" rx=".6"/>`),
  },
  { // selo com visto
    file: "capa-porque-nos.png",
    svg: ICON(`<path d="M12 2.8l2.2 1.6 2.7-.1.8 2.6 2.2 1.6-.9 2.6.9 2.6-2.2 1.6-.8 2.6-2.7-.1L12 21.2l-2.2-1.6-2.7.1-.8-2.6-2.2-1.6.9-2.6-.9-2.6 2.2-1.6.8-2.6 2.7.1z"/><path d="M8.6 12.2l2.3 2.3 4.6-4.8"/>`),
  },
  { // euro
    file: "capa-preco.png",
    svg: ICON(`<circle cx="12" cy="12" r="9"/><path d="M15.6 8.4a4.6 4.6 0 1 0 0 7.2"/><path d="M7.2 10.6h6M7.2 13.4h6"/>`),
  },
];

const ff = (args) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: "inherit" });
const dur = (f) =>
  parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());

rmSync(BUILD, { recursive: true, force: true });
mkdirSync(BUILD, { recursive: true });
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: W, height: H } });
const shot = async (html, path, w = W, h = H) => {
  await tab.setViewportSize({ width: w, height: h });
  const file = join(BUILD, "page.html");
  writeFileSync(file, page(html, w, h));
  await tab.goto("file://" + file, { waitUntil: "networkidle" });
  await tab.evaluate(() => document.fonts.ready);
  // O essencial tem de acabar antes da caixa de resposta das stories (~y 1550).
  const low = await tab.evaluate(() => {
    let max = 0;
    for (const el of document.querySelectorAll(".story > *:not(.brand):not(.count), .story li")) {
      max = Math.max(max, el.getBoundingClientRect().bottom);
    }
    return Math.round(max);
  });
  if (h === H && low > 1560) console.warn(`ATENÇÃO: ${path} tem conteúdo até y=${low}`);
  await tab.screenshot({ path });
  return low;
};

for (const s of STATIC) {
  const low = await shot(s.html, join(OUT, s.file));
  console.log(`✓ ${s.file} (até y=${low})`);
}
for (const c of COVERS) {
  await shot(`<div class="cover">${c.svg}</div>`, join(OUT, c.file), 1080, 1080);
  console.log(`✓ ${c.file}`);
}
for (const v of VIDEOS) {
  const bg = join(BUILD, v.file.replace(".mp4", ".png"));
  await shot(`<div class="story dark clipbg"><div class="label"><span>${v.label}</span><small>drivecell.pt</small></div></div>`, bg);
  v.bg = bg;
}
await browser.close();

for (const v of VIDEOS) {
  const src = join(CLIPS, v.clip);
  const speed = v.speed ?? 1;
  const len = dur(src) / speed + (v.hold ?? 0);
  ff([
    "-loop", "1", "-i", v.bg, "-i", src,
    "-filter_complex",
    `[1:v]setpts=PTS/${speed}${v.hold ? `,tpad=stop_mode=clone:stop_duration=${v.hold}` : ""},scale=1000:1250,setsar=1[c];` +
      `[0:v][c]overlay=40:240:shortest=1,fps=30,format=yuv420p[out]`,
    "-map", "[out]", "-t", len.toFixed(2),
    "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-movflags", "+faststart", "-an",
    join(OUT, v.file),
  ]);
  console.log(`✓ ${v.file} (${len.toFixed(1)} s)`);
}

rmSync(BUILD, { recursive: true, force: true });
console.log("Gerado em", OUT);

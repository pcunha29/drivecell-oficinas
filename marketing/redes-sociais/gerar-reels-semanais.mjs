/**
 * Versões em reel (vídeo vertical 9:16) dos posts semanais 11 a 15.
 *
 * Porquê: na análise de 3/12 os reels de lançamento chegaram a 75–283 contas, quase todas
 * não seguidoras, e os posts semanais em foto só a 8–13. A média de visualização era de 2 a 5 s,
 * por isso cada reel abre logo com uma pergunta grande (legível no 1.º fotograma) e só depois
 * mostra o conteúdo, aos poucos.
 *
 * Uso (a partir da raiz do repositório; precisa do ffmpeg):
 *   node marketing/redes-sociais/gerar-reels-semanais.mjs            # todos
 *   node marketing/redes-sociais/gerar-reels-semanais.mjs 11 13      # só alguns
 *
 * Saída em marketing/redes-sociais/reels/: NN-nome.mp4 (1080×1920, 30 fps, sem som; juntar música
 * no Instagram) e NN-nome-capa.png (capa para escolher no Business Suite).
 *
 * Zonas seguras: o essencial fica entre y≈240 e y≈1560 (a grelha do perfil mostra o centro em 3:4
 * e o Instagram tapa o fundo com a legenda e a direita com os botões).
 * Textos em "você", sem travessões e sem referências regionais.
 */
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, "../..");
const OUT = join(HERE, "reels");
const BUILD = join(HERE, ".build-reels");
const require = createRequire(join(REPO, "package.json"));
const { chromium } = require("playwright");

const W = 1080;
const H = 1920;
const FPS = 30;
const PHONE = "913 614 963";

const logo = (name) =>
  "data:image/png;base64," + readFileSync(join(REPO, "public/logos", name)).toString("base64");
const LOGO_COLOR = logo("logo-full-color.png");
const LOGO_WHITE = logo("logo-full-white.png");

const CHECK = (stroke) =>
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23${stroke}' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12l5 5L20 7'/%3E%3C/svg%3E")`;
const CROSS = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%238a8f96' stroke-width='3' stroke-linecap='round'%3E%3Cpath d='M7 7l10 10M17 7L7 17'/%3E%3C/svg%3E")`;

const CSS = `
* { box-sizing: border-box; margin: 0; padding: 0; }
:root { --night: #0d2c4a; --gold: #b18d56; --gold-soft: #d4b47e; --cream: #f4f1ea; --ink: #0f1d2b; --ink2: #3a4654; --line: #ddd5c6; }
html, body { width: ${W}px; height: ${H}px; overflow: hidden; }
body { font-family: Geist, Inter, Arial, sans-serif; color: var(--ink); -webkit-font-smoothing: antialiased; }
.reel { width: ${W}px; height: ${H}px; position: relative; overflow: hidden; }
.light { background: var(--cream); }
.dark { background: radial-gradient(ellipse 90% 60% at 50% 40%, #16406b 0%, #0d2c4a 60%, #081d33 100%); color: #fff; }
.scene { position: absolute; inset: 0; padding: 250px 90px 0; display: flex; flex-direction: column; }
.serif { font-family: "Instrument Serif", Georgia, serif; font-weight: 400; letter-spacing: -0.01em; }
em { font-style: italic; color: var(--gold); }
.dark em { color: var(--gold-soft); }
.brand { display: flex; align-items: center; gap: 16px; }
.brand img { height: 50px; width: auto; }
.brand span { font-size: 22px; font-weight: 600; letter-spacing: 0.2em; text-transform: uppercase; color: var(--gold); }
.kicker { font-size: 28px; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: var(--gold); }
.dark .kicker { color: var(--gold-soft); }

/* cena 1: a pergunta */
.hook { justify-content: center; padding-top: 0; padding-bottom: 180px; }
.hook .brand { position: absolute; top: 250px; left: 90px; }
.hook h1 { font-size: 150px; line-height: 0.96; color: var(--night); margin-top: 30px; }
.dark .hook h1, .hook.dark h1 { color: #fff; }
.hook .zw { transform-origin: left center; }
.hook .bar { width: 140px; height: 7px; background: var(--gold); margin-top: 56px; transform-origin: left; }

/* cena 2: o conteúdo */
.body { justify-content: center; padding-top: 330px; padding-bottom: 330px; }
.body > .top { position: absolute; top: 250px; left: 90px; }
.body h1 { font-size: 112px; line-height: 0.98; color: var(--night); margin-top: 22px; }
.dark .body h1 { color: #fff; }
.sub { font-size: 40px; line-height: 1.4; color: var(--ink2); margin-top: 36px; }
.dark .sub { color: #cfd8e2; }
.sub b { color: var(--night); font-weight: 600; }
.dark .sub b { color: #fff; }

.ticks { list-style: none; display: flex; flex-direction: column; gap: 40px; margin-top: 64px; }
.ticks li { display: flex; align-items: flex-start; gap: 26px; font-size: 48px; line-height: 1.25; font-weight: 600; color: var(--night); }
.dark .ticks li { color: #fff; }
.ticks li::before { content: ""; flex: none; width: 56px; height: 56px; border-radius: 50%; background: var(--gold) ${CHECK("0d2c4a")} center/60% no-repeat; }
.ticks li small { display: block; font-size: 34px; font-weight: 400; color: var(--ink2); margin-top: 6px; }
.dark .ticks li small { color: #aebbc9; }

.split { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; margin-top: 64px; }
.col { border-radius: 24px; padding: 38px 32px 44px; }
.col h3 { font-size: 27px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; margin-bottom: 28px; }
.col ul { list-style: none; display: flex; flex-direction: column; gap: 32px; }
.col li { position: relative; display: flex; gap: 16px; font-size: 36px; line-height: 1.25; }
.col li::before { content: ""; flex: none; width: 38px; height: 38px; border-radius: 50%; margin-top: 2px; }
.col.before { background: #e9e4da; color: #5b6470; }
.col.before h3 { color: #7b8490; }
.col.before li::before { background: #fff ${CROSS} center/62% no-repeat; }
.col.before li .x { background: linear-gradient(#b4432f, #b4432f) no-repeat 0 56% / 0% 4px; -webkit-box-decoration-break: clone; }
.col.after { background: var(--night); color: #fff; }
.col.after h3 { color: var(--gold-soft); }
.col.after li::before { background: var(--gold) ${CHECK("0d2c4a")} center/62% no-repeat; }

.steps { list-style: none; display: flex; flex-direction: column; gap: 28px; margin-top: 64px; }
.steps li { display: flex; gap: 30px; align-items: flex-start; background: rgba(255,255,255,0.07); border: 2px solid rgba(255,255,255,0.14); border-radius: 24px; padding: 40px 36px; }
.steps b { flex: none; display: grid; place-items: center; width: 80px; height: 80px; border-radius: 50%; background: var(--gold); color: var(--night); font-size: 40px; }
.steps p { font-size: 42px; line-height: 1.25; font-weight: 600; }
.steps p small { display: block; font-size: 32px; font-weight: 400; color: #aebbc9; margin-top: 8px; }

/* cena 3: a oferta */
.cta { justify-content: center; padding-top: 0; padding-bottom: 200px; }
.cta img.logo { width: 440px; }
.cta .bar { width: 120px; height: 6px; background: var(--gold); margin: 60px 0 50px; transform-origin: left; }
.cta h1 { font-size: 118px; line-height: 0.98; }
.cta p { font-size: 40px; line-height: 1.4; color: #cfd8e2; margin-top: 40px; }
.cta .pill { align-self: flex-start; margin-top: 64px; background: var(--gold); color: var(--night); font-size: 42px; font-weight: 700; padding: 30px 46px; border-radius: 999px; }
.cta .contact { margin-top: 44px; font-size: 34px; color: #aebbc9; }
.cta .contact b { color: #fff; font-weight: 600; }
.cta .contact span { color: var(--gold-soft); font-weight: 600; }

/* festas */
.festas { justify-content: center; align-items: center; text-align: center; padding-top: 0; padding-bottom: 160px; }
.festas img.logo { width: 400px; }
.festas h1 { font-size: 230px; line-height: 0.95; margin-top: 90px; }
.festas p { font-size: 44px; line-height: 1.4; color: #cfd8e2; margin-top: 56px; max-width: 820px; }
.festas .bar { width: 140px; height: 6px; background: var(--gold); margin-top: 80px; }
.spark { position: absolute; width: 10px; height: 10px; border-radius: 50%; background: var(--gold-soft); opacity: 0; }

/* animações (o gerador congela-as e avança fotograma a fotograma) */
@keyframes up { from { opacity: 0; transform: translateY(46px); } to { opacity: 1; transform: none; } }
@keyframes fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes out { from { opacity: 1; transform: none; } to { opacity: 0; transform: translateY(-40px); } }
@keyframes grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes zoom { from { transform: scale(1); } to { transform: scale(1.045); } }
@keyframes strike { from { background-size: 0% 4px; } to { background-size: 100% 4px; } }
@keyframes pop { from { opacity: 0; transform: scale(0.86); } to { opacity: 1; transform: scale(1); } }
@keyframes twinkle { 0% { opacity: 0; transform: translateY(0) scale(0.6); } 30% { opacity: 1; } 100% { opacity: 0; transform: translateY(-160px) scale(1); } }
`;

// a(anim, início, duração): estilo inline de animação; várias separadas por vírgula.
const a = (...specs) =>
  `style="animation: ${specs
    .map(([name, t, d = 0.6]) => `${name} ${d}s cubic-bezier(.2,.7,.2,1) ${t}s ${name === "out" ? "forwards" : "both"}`)
    .join(", ")}"`;

const page = (body, bg) =>
  `<!doctype html><html lang="pt-PT"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">
<style>${CSS}</style></head><body><div class="reel ${bg}">${body}</div></body></html>`;

const brand = (white = false) =>
  `<div class="brand"><img src="${white ? LOGO_WHITE : LOGO_COLOR}" alt="DriveCell"><span>Oficinas</span></div>`;

// Cena 1: pergunta visível logo no 1.º fotograma; sai aos `end` segundos.
const hook = (kicker, title, end, white = false) => `
  <div class="scene hook" ${a(["out", end, 0.45])}>
    ${brand(white)}
    <div class="zw" ${a(["zoom", 0, end])}>
      <div class="kicker">${kicker}</div>
      <h1 class="serif">${title}</h1>
      <div class="bar" ${a(["grow", 0.15, 0.7])}></div>
    </div>
  </div>`;

// Cena 3: oferta e contacto, sobre fundo escuro (cobre a cena anterior).
const cta = (t, title = "30 dias grátis, <em>com os dados da sua oficina.</em>",
  text = "Nós passamos os seus clientes e viaturas e ensinamos a equipa.") => `
  <div class="scene cta dark" ${a(["fade", t, 0.45])}>
    <img class="logo" src="${LOGO_WHITE}" alt="DriveCell" ${a(["up", t + 0.15])}>
    <div class="bar" ${a(["grow", t + 0.35, 0.6])}></div>
    <h1 class="serif" ${a(["up", t + 0.35])}>${title}</h1>
    <p ${a(["up", t + 0.7])}>${text}</p>
    <div class="pill" ${a(["pop", t + 1.1, 0.5])}>Mande-nos uma mensagem</div>
    <div class="contact" ${a(["fade", t + 1.4])}>ou ligue <b>${PHONE}</b> · <span>drivecell.pt</span></div>
  </div>`;

const REELS = [
  {
    id: "11", file: "11-dados", bg: "light", dur: 11.5, cover: 8.4,
    body: (T = 2.6) => `
      ${hook("Pergunta justa", "E se um dia quiser <em>mudar de programa?</em>", T)}
      <div class="scene body">
        <div class="top" ${a(["fade", T + 0.1])}>${brand()}</div>
        <div class="kicker" ${a(["up", T + 0.2])}>Os seus dados</div>
        <h1 class="serif" ${a(["up", T + 0.35])}>Os dados são <em>da sua oficina.</em></h1>
        <ul class="ticks">
          <li ${a(["up", T + 1.2])}><span>Exporta quando quiser<small>clientes, viaturas e ordens, em ficheiros que abrem no Excel</small></span></li>
          <li ${a(["up", T + 2.3])}><span>Se sair, não perde nada<small>a conta fica 90 dias só para consulta e pode levar tudo</small></span></li>
          <li ${a(["up", T + 3.4])}><span>Cada oficina só vê os seus dados<small>e cada pessoa da equipa entra com o seu acesso</small></span></li>
        </ul>
      </div>
      ${cta(8.8)}`,
  },
  {
    id: "12", file: "12-quem-responde", bg: "light", dur: 11.5, cover: 8.4,
    body: (T = 2.6) => `
      ${hook("Quem está por trás", "Quem lhe responde <em>quando manda mensagem?</em>", T)}
      <div class="scene body">
        <div class="top" ${a(["fade", T + 0.1])}>${brand()}</div>
        <div class="kicker" ${a(["up", T + 0.2])}>Quem está por trás</div>
        <h1 class="serif" ${a(["up", T + 0.35])}>Pessoas. <em>Não um robô.</em></h1>
        <p class="sub" ${a(["up", T + 0.9])}>Uma equipa portuguesa que fez o DriveCell <b>a pensar nas oficinas independentes.</b></p>
        <ul class="ticks">
          <li ${a(["up", T + 1.9])}><span>Respondemos por mensagem ou chamada<small>sem menus nem esperas</small></span></li>
          <li ${a(["up", T + 3.0])}><span>Ajudamos a começar<small>passamos os dados e ensinamos a equipa, na oficina ou à distância</small></span></li>
        </ul>
      </div>
      ${cta(8.8)}`,
  },
  {
    id: "13", file: "13-antes-depois", bg: "light", dur: 12, cover: 8.9,
    body: (T = 2.6) => `
      ${hook("Antes e depois", "Ainda usa <em>caderno e quadro branco?</em>", T)}
      <div class="scene body">
        <div class="top" ${a(["fade", T + 0.1])}>${brand()}</div>
        <div class="kicker" ${a(["up", T + 0.2])}>Antes e depois</div>
        <h1 class="serif" ${a(["up", T + 0.35])}>Menos papéis, <em>mais tempo na oficina.</em></h1>
        <div class="split">
          <div class="col before" ${a(["up", T + 0.9])}><h3>Antes</h3><ul>
            <li ${a(["fade", T + 1.2, 0.4])}><span><span class="x" ${a(["strike", T + 3.0, 0.35])}>Marcações num caderno</span></span></li>
            <li ${a(["fade", T + 1.5, 0.4])}><span><span class="x" ${a(["strike", T + 3.2, 0.35])}>Carros num quadro branco</span></span></li>
            <li ${a(["fade", T + 1.8, 0.4])}><span><span class="x" ${a(["strike", T + 3.4, 0.35])}>Contas à mão</span></span></li>
            <li ${a(["fade", T + 2.1, 0.4])}><span><span class="x" ${a(["strike", T + 3.6, 0.35])}>“Isto já foi pago?”</span></span></li></ul></div>
          <div class="col after" ${a(["up", T + 3.9])}><h3>Com o DriveCell</h3><ul>
            <li ${a(["fade", T + 4.2, 0.4])}>Marcações no calendário</li>
            <li ${a(["fade", T + 4.5, 0.4])}>Todos os carros num quadro</li>
            <li ${a(["fade", T + 4.8, 0.4])}>Total calculado</li>
            <li ${a(["fade", T + 5.1, 0.4])}>Por cobrar à vista</li></ul></div>
        </div>
      </div>
      ${cta(9.3)}`,
  },
  {
    id: "14", file: "14-comecar", bg: "dark", dur: 11.5, cover: 8.4,
    body: (T = 2.6) => `
      ${hook("Como começar", "Mudar de sistema <em>dá muito trabalho?</em>", T, true)}
      <div class="scene body">
        <div class="top" ${a(["fade", T + 0.1])}>${brand(true)}</div>
        <div class="kicker" ${a(["up", T + 0.2])}>Como começar</div>
        <h1 class="serif" ${a(["up", T + 0.35])}>Não. Começar é <em>simples.</em></h1>
        <ol class="steps">
          <li ${a(["up", T + 1.2])}><b>1</b><p>Mande-nos uma mensagem<small>marcamos uma demonstração de 15 minutos</small></p></li>
          <li ${a(["up", T + 2.3])}><b>2</b><p>Nós preparamos tudo<small>passamos os seus clientes e viaturas e ensinamos a equipa</small></p></li>
          <li ${a(["up", T + 3.4])}><b>3</b><p>Use 30 dias grátis<small>sem cartão; no fim, decide se continua</small></p></li>
        </ol>
      </div>
      ${cta(8.8, "Comece o ano <em>já organizado.</em>", "30 dias grátis, com os dados da sua oficina. Sem cartão e sem fidelização.")}`,
  },
  {
    id: "15", file: "15-boas-festas", bg: "dark", dur: 7, cover: 3.5,
    body: () => {
      const sparks = Array.from({ length: 18 }, (_, i) => {
        const x = 90 + ((i * 337) % 900);
        const y = 700 + ((i * 211) % 900);
        const t = 0.3 + ((i * 0.37) % 5.2);
        return `<i class="spark" style="left:${x}px;top:${y}px;animation: twinkle 1.8s ease-out ${t.toFixed(2)}s both"></i>`;
      }).join("");
      return `${sparks}
      <div class="scene festas">
        <img class="logo" src="${LOGO_WHITE}" alt="DriveCell">
        <h1 class="serif" ${a(["zoom", 0, 7])}>Boas <em>festas!</em></h1>
        <div class="bar" ${a(["grow", 0.9, 0.7])}></div>
        <p ${a(["up", 1.3, 0.7])}>Um bom Natal e um 2027 com a oficina cheia de trabalho.</p>
      </div>`;
    },
  },
];

const only = process.argv.slice(2);
const todo = only.length ? REELS.filter((r) => only.includes(r.id)) : REELS;

rmSync(BUILD, { recursive: true, force: true });
mkdirSync(BUILD, { recursive: true });
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: W, height: H } });

const seek = (t) =>
  tab.evaluate((ms) => {
    for (const an of document.getAnimations()) { an.pause(); an.currentTime = ms; }
  }, t * 1000);

for (const r of todo) {
  const file = join(BUILD, `${r.file}.html`);
  writeFileSync(file, page(r.body(), r.bg));
  await tab.goto("file://" + file, { waitUntil: "networkidle" });
  await tab.evaluate(() => document.fonts.ready);

  // Verifica se o conteúdo cabe acima da zona tapada pela legenda (y < 1600) no momento da capa.
  await seek(r.cover);
  const low = await tab.evaluate(() => {
    let max = 0;
    for (const el of document.querySelectorAll(".scene li, .scene p, .scene h1, .pill, .contact, .split")) {
      const s = getComputedStyle(el.closest(".scene"));
      if (s.opacity === "0") continue;
      max = Math.max(max, el.getBoundingClientRect().bottom);
    }
    return Math.round(max);
  });
  if (low > 1600) console.warn(`ATENÇÃO: ${r.file} tem conteúdo até y=${low} (a legenda do Instagram tapa a partir de ~1600)`);
  await tab.screenshot({ path: join(OUT, `${r.file}-capa.png`) });

  const mp4 = join(OUT, `${r.file}.mp4`);
  const ff = spawn("ffmpeg", [
    "-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-",
    "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-pix_fmt", "yuv420p",
    "-movflags", "+faststart", "-an", mp4,
  ], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((ok, ko) => ff.on("close", (c) => (c === 0 ? ok() : ko(new Error("ffmpeg " + c)))));
  const frames = Math.round(r.dur * FPS);
  for (let f = 0; f < frames; f++) {
    await seek(f / FPS);
    const buf = await tab.screenshot({ type: "jpeg", quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise((ok) => ff.stdin.once("drain", ok));
  }
  ff.stdin.end();
  await done;
  console.log(`✓ ${r.file}.mp4 (${r.dur} s) + capa${low > 1600 ? "" : `, conteúdo até y=${low}`}`);
}

await browser.close();
rmSync(BUILD, { recursive: true, force: true });
console.log("Gerado em", OUT);

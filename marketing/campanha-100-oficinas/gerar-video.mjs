/**
 * Vídeo de 1 minuto para enviar por WhatsApp a quem responde ao folheto ("recebe um vídeo de 1 minuto").
 *
 * Uso (a partir da raiz do repositório; precisa do ffmpeg e dos vídeos dos posts):
 *   node marketing/redes-sociais/gerar-posts.mjs        # se ainda não existirem os vídeos em arranque/
 *   node marketing/campanha-100-oficinas/gerar-video.mjs
 *
 * Saída: marketing/campanha-100-oficinas/video-1-minuto.mp4 (1080×1350, sem som, < 16 MB para o WhatsApp).
 * Estrutura: ecrã inicial → os 4 passos dos posts (marcar, cliente, ordem, entregue) → ecrã final com a oferta.
 * Os clips vêm só da demo da Oficina Ferreira & Filhos, já recortados (sem nome, selo DEMO nem textos em "tu").
 */
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, "../..");
const CLIPS = join(REPO, "marketing/redes-sociais/arranque");
const BUILD = join(HERE, ".build-video");
const OUT = join(HERE, "video-1-minuto.mp4");
const require = createRequire(join(REPO, "package.json"));
const { chromium } = require("playwright");

const W = 1080;
const H = 1350;
const PHONE = "913 614 963";
const LOGO_WHITE =
  "data:image/png;base64," + readFileSync(join(REPO, "public/logos/logo-full-white.png")).toString("base64");

// Os 4 passos, pela ordem do trabalho na oficina. `speed` encurta para o total ficar perto de 1 minuto;
// `hold` congela o último fotograma (o arrasto para "Entregue" é rápido).
const STEPS = [
  { file: "3-marcacao.mp4" },
  { file: "4-cliente.mp4", speed: 1.15 },
  { file: "5-ordem.mp4", speed: 1.1 },
  { file: "6-entregue.mp4", hold: 1.2 },
];
const INTRO_S = 3;
const OUTRO_S = 6;
const FADE = 0.35;

const CSS = `
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: ${W}px; height: ${H}px; }
body { font-family: Geist, Inter, Arial, sans-serif; -webkit-font-smoothing: antialiased; }
.card { width: ${W}px; height: ${H}px; background: radial-gradient(ellipse 80% 60% at 50% 40%, #16406b 0%, #0d2c4a 60%, #081d33 100%);
  color: #fff; display: flex; flex-direction: column; justify-content: center; padding: 0 96px; }
.card img { width: 460px; }
.rule { width: 110px; height: 5px; background: #b18d56; margin: 56px 0 46px; }
h1 { font-family: "Instrument Serif", Georgia, serif; font-weight: 400; font-size: 118px; line-height: 0.98; letter-spacing: -0.01em; }
h1 em { color: #d4b47e; }
p { font-size: 38px; line-height: 1.4; color: #cfd8e2; margin-top: 40px; }
p b { color: #fff; font-weight: 600; }
.phone { margin-top: 64px; padding-top: 40px; border-top: 2px solid rgba(255,255,255,0.18); }
.phone span { display: block; font-size: 30px; color: #aebbc9; }
.phone strong { display: block; font-size: 96px; font-weight: 700; letter-spacing: 0.01em; margin-top: 6px; }
.site { margin-top: 26px; font-size: 32px; color: #d4b47e; font-weight: 600; }
`;

const page = (body) => `<!doctype html><html lang="pt-PT"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;600;700&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">
<style>${CSS}</style></head><body>${body}</body></html>`;

const INTRO = `<div class="card">
  <img src="${LOGO_WHITE}" alt="DriveCell">
  <div class="rule"></div>
  <h1>A sua oficina <em>em 1&nbsp;minuto.</em></h1>
  <p>Marcar, registar o cliente, fazer a ordem e entregar o carro. Veja como fica simples.</p>
</div>`;

const OUTRO = `<div class="card">
  <img src="${LOGO_WHITE}" alt="DriveCell">
  <div class="rule"></div>
  <h1>30 dias grátis, <em>com os dados da sua oficina.</em></h1>
  <p>Nós passamos os seus clientes e viaturas e ensinamos a equipa. <b>Prefere ver ao vivo? Vamos à sua oficina.</b></p>
  <div class="phone"><span>WhatsApp ou chamada</span><strong>${PHONE}</strong></div>
  <div class="site">drivecell.pt</div>
</div>`;

const ff = (args) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: "inherit" });

rmSync(BUILD, { recursive: true, force: true });
mkdirSync(BUILD, { recursive: true });

const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: W, height: H } });
for (const [name, html] of [["intro", INTRO], ["outro", OUTRO]]) {
  const file = join(BUILD, `${name}.html`);
  writeFileSync(file, page(html));
  await tab.goto("file://" + file, { waitUntil: "networkidle" });
  await tab.evaluate(() => document.fonts.ready);
  const over = await tab.evaluate(() => document.body.scrollHeight > document.body.clientHeight + 1);
  if (over) console.warn("ATENÇÃO: o texto não cabe no ecrã", name);
  await tab.screenshot({ path: join(BUILD, `${name}.png`) });
}
await browser.close();

// Cada segmento normalizado (1080×1350, 30 fps, yuv420p) e com fade de entrada e saída; depois concat.
const inputs = [];
const parts = [];
const add = (args, chain) => {
  const i = parts.length; // um -i por segmento, pela mesma ordem
  inputs.push(...args);
  parts.push({ i, chain });
};
const card = (png, dur) =>
  add(["-loop", "1", "-t", String(dur), "-i", png], (i) =>
    `[${i}:v]fps=30,format=yuv420p,fade=t=in:st=0:d=${FADE},fade=t=out:st=${dur - FADE}:d=${FADE}`);

card(join(BUILD, "intro.png"), INTRO_S);
for (const s of STEPS) {
  const src = join(CLIPS, s.file);
  const dur = parseFloat(
    execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src]).toString(),
  );
  const len = dur / (s.speed ?? 1) + (s.hold ?? 0);
  add(["-t", String(dur), "-i", src], (i) =>
    `[${i}:v]setpts=PTS/${s.speed ?? 1}` +
    (s.hold ? `,tpad=stop_mode=clone:stop_duration=${s.hold}` : "") +
    `,fps=30,format=yuv420p,fade=t=in:st=0:d=${FADE},fade=t=out:st=${(len - FADE).toFixed(3)}:d=${FADE}`);
}
card(join(BUILD, "outro.png"), OUTRO_S);

const filter =
  parts.map((p, n) => `${p.chain(p.i)},setsar=1[s${n}]`).join(";") +
  ";" + parts.map((_, n) => `[s${n}]`).join("") + `concat=n=${parts.length}:v=1:a=0[out]`;

ff([
  ...inputs,
  "-filter_complex", filter, "-map", "[out]",
  "-c:v", "libx264", "-preset", "slow", "-crf", "22", "-pix_fmt", "yuv420p",
  "-movflags", "+faststart", "-an", OUT,
]);

rmSync(BUILD, { recursive: true, force: true });
const secs = parseFloat(
  execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", OUT]).toString(),
);
console.log(`Gerado: ${OUT} (${secs.toFixed(1)} s, ${(statSync(OUT).size / 1e6).toFixed(1)} MB)`);

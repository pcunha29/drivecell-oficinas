/**
 * Autocolante redondo (40 mm) para fechar a aba dos envelopes da campanha.
 *
 * Uso (a partir da raiz do repositório):
 *   node marketing/campanha-100-oficinas/gerar-autocolante.mjs
 *
 * Saída em marketing/campanha-100-oficinas/autocolante/:
 *   autocolante-40mm-grafica.pdf  44 × 44 mm (40 mm + 2 mm de sangria), fundo até à borda
 *   autocolante-preview.png       como fica depois de cortado em círculo
 *   envelope-preview.png          o autocolante a fechar a aba de um envelope C5 branco
 */
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, "../..");
const OUT = join(HERE, "autocolante");
const BUILD = join(HERE, ".build-autocolante");
const require = createRequire(join(REPO, "package.json"));
const { chromium } = require("playwright");

const SYMBOL =
  "data:image/png;base64," + readFileSync(join(HERE, "assets/simbolo-branco-dourado.png")).toString("base64");

// Tudo em mm; o círculo de corte tem 40 mm e o fundo vai até 44 mm (sangria).
const sticker = (cut) => `
<div class="s ${cut ? "cut" : ""}">
  <div class="ring"></div>
  <img src="${SYMBOL}" alt="">
  <span>drivecell.pt</span>
</div>`;

const CSS = `
* { margin: 0; padding: 0; box-sizing: border-box; }
@page { size: 44mm 44mm; margin: 0; }
html, body { background: transparent; }
body { font-family: Geist, Inter, Arial, sans-serif; }
.s { position: relative; width: 44mm; height: 44mm; overflow: hidden;
  background: radial-gradient(circle at 50% 42%, #1b4470 0%, #0d2c4a 58%, #0a2440 100%); }
.s.cut { border-radius: 50%; width: 40mm; height: 40mm; margin: 2mm; box-shadow: 0 0.8mm 2mm rgba(0,0,0,0.25); }
.ring { position: absolute; left: 50%; top: 50%; width: 35mm; height: 35mm; transform: translate(-50%, -50%);
  border: 0.35mm solid rgba(212,180,126,0.85); border-radius: 50%; }
.s img { position: absolute; left: 50%; top: 45%; width: 19mm; transform: translate(-52%, -50%); }
.s span { position: absolute; left: 0; right: 0; top: 66%; text-align: center; font-size: 5.6pt; font-weight: 600;
  letter-spacing: 0.12em; color: #d4b47e; }
`;

const page = (body, extra = "") => `<!doctype html><html lang="pt-PT"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@500;600&display=swap" rel="stylesheet">
<style>${CSS}${extra}</style></head><body>${body}</body></html>`;

// Pré-visualização: verso de um envelope C5 (229 × 162 mm) com a aba fechada pelo autocolante.
const ENVELOPE = `
<div class="env">
  <div class="flap"></div>
  <div class="seal">${sticker(true)}</div>
</div>`;
const ENV_CSS = `
@page { size: 260mm 190mm; margin: 0; }
body { background: #e9e6df; width: 260mm; height: 190mm; display: grid; place-items: center; }
.env { position: relative; width: 229mm; height: 162mm; background: #fbfbf9; box-shadow: 0 2mm 6mm rgba(0,0,0,0.12);
  border-radius: 1mm; overflow: hidden; }
.flap { position: absolute; left: 0; right: 0; top: 0; height: 82mm; background: #f4f4f1;
  clip-path: polygon(0 0, 100% 0, 50% 100%); border-bottom: 0; filter: drop-shadow(0 0.5mm 0.6mm rgba(0,0,0,0.08)); }
.seal { position: absolute; left: 50%; top: 82mm; transform: translate(-50%, -50%); }
`;

rmSync(BUILD, { recursive: true, force: true });
mkdirSync(BUILD, { recursive: true });
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const tab = await browser.newPage({ deviceScaleFactor: 4 });
const load = async (name, html) => {
  const file = join(BUILD, `${name}.html`);
  writeFileSync(file, html);
  await tab.goto("file://" + file, { waitUntil: "networkidle" });
  await tab.evaluate(() => document.fonts.ready);
};

await load("print", page(sticker(false)));
await tab.pdf({ path: join(OUT, "autocolante-40mm-grafica.pdf"), preferCSSPageSize: true, printBackground: true });

await tab.setViewportSize({ width: 200, height: 200 });
await load("preview", page(sticker(true), "body { width: 44mm; height: 44mm; }"));
await tab.locator(".s").screenshot({ path: join(OUT, "autocolante-preview.png"), omitBackground: true });

await tab.setViewportSize({ width: 1000, height: 730 });
await load("envelope", page(ENVELOPE, ENV_CSS));
await tab.screenshot({ path: join(OUT, "envelope-preview.png") });

await browser.close();
rmSync(BUILD, { recursive: true, force: true });
console.log("Gerado em", OUT);

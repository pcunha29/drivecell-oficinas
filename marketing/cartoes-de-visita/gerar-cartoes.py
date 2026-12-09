"""
Cartões de visita DriveCell (85 × 55 mm) para deixar em lojas de peças, pneus, lavagens e cafés de zonas industriais.
Três propostas, cada uma com frente e verso:

  A  O cartão-pergunta   frente azul com uma pergunta que o dono da oficina não sabe responder de cabeça
  B  Recomendado por     a loja carimba ou escreve o nome no verso: dá-lhe um papel e mostra de onde veio o contacto
  C  O mini-quadro       frente com o quadro da app desenhado em pequeno: percebe-se o produto sem ler
  D  Mini-quadro + pontos  a frente e o desenho do C, com os três pontos do verso do A

Uso (a partir da raiz do repositório):
  python3 -m venv /tmp/cartoes-venv && /tmp/cartoes-venv/bin/pip install qrcode pillow
  /tmp/cartoes-venv/bin/python marketing/cartoes-de-visita/gerar-cartoes.py

Saída, nesta pasta:
  cartao-{a,b,c,d}-grafica.pdf   frente e verso, 89 × 59 mm (85 × 55 + 2 mm de sangria), para a gráfica
  cartoes-preview.png          as quatro propostas lado a lado, já cortadas

Cada QR abre o WhatsApp com uma mensagem que diz de que cartão veio ("cartão A", "B", "C" ou "D").
Regras dos textos: "você", sem travessão, sem preço, sem referências regionais.
"""
import base64
import io
import subprocess
import urllib.parse
from pathlib import Path

import qrcode
import qrcode.image.svg
from qrcode.constants import ERROR_CORRECT_L

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]

PHONE = "351913614963"
PHONE_LABEL = "913 614 963"


def uri(path: Path) -> str:
    return "data:image/png;base64," + base64.b64encode(path.read_bytes()).decode()


def qr_svg(tag: str) -> str:
    text = f"Olá! Tenho interesse no DriveCell. (cartão {tag})"
    url = f"https://wa.me/{PHONE}?text={urllib.parse.quote(text)}"
    qr = qrcode.QRCode(error_correction=ERROR_CORRECT_L, border=0, image_factory=qrcode.image.svg.SvgPathImage)
    qr.add_data(url)
    qr.make(fit=True)
    buf = io.BytesIO()
    qr.make_image(fill_color="#0d2c4a").save(buf)
    svg = buf.getvalue().decode()
    svg = svg[svg.index("<svg"):].replace("<svg ", '<svg preserveAspectRatio="xMidYMid meet" ', 1)
    return f'<div class="qr">{svg}</div>'


LOGO = uri(HERE / "assets/logo-cor.png")
LOGO_W = uri(HERE / "assets/logo-branco-dourado.png")
SYMBOL = uri(REPO / "marketing/campanha-100-oficinas/assets/simbolo-branco-dourado.png")

CSS = """
@page { size: 89mm 59mm; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
:root { --night: #0d2c4a; --night2: #0a2440; --gold: #b18d56; --gold-soft: #d4b47e; --ink: #0f1d2b; --ink2: #3a4654;
  --line: #d8d1c3; --cream: #f6f2ea; }
html, body { background: #fff; }
body { font-family: Inter, Arial, sans-serif; color: var(--ink); -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.serif { font-family: "Instrument Serif", Georgia, serif; font-weight: 400; letter-spacing: -0.005em; }
.card { position: relative; width: 89mm; height: 59mm; padding: 6mm; overflow: hidden; display: flex; flex-direction: column;
  break-after: page; background: #fff; }
.navy { background: radial-gradient(circle at 85% 0%, #1b4470 0%, var(--night) 55%, var(--night2) 100%); color: #fff; }
.cream { background: var(--cream); }
.logo { height: 3.9mm; width: auto; display: block; align-self: flex-start; }
.kicker { font-size: 5.6pt; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: var(--gold); }
.qr { width: 17mm; height: 17mm; flex: none; }
.qr svg { width: 100%; height: 100%; display: block; }
.phone { font-size: 11pt; font-weight: 700; color: var(--night); letter-spacing: 0.01em; line-height: 1.1; white-space: nowrap; }
.small { font-size: 6.2pt; line-height: 1.4; color: var(--ink2); }
.foot { margin-top: auto; display: flex; justify-content: space-between; align-items: baseline; font-size: 6.2pt; }

/* A: o cartão-pergunta */
.a-front h1 { margin-top: auto; font-size: 19pt; line-height: 1.02; color: #fff; -webkit-text-stroke: 0.15px #fff; }
.a-front h1 em { color: var(--gold-soft); -webkit-text-stroke: 0.15px var(--gold-soft); }
.a-front .foot { margin-top: 3.2mm; color: rgba(255,255,255,0.72); letter-spacing: 0.04em; }
.a-front .foot b { color: var(--gold-soft); font-weight: 600; letter-spacing: 0.08em; }
.a-back { flex-direction: row; gap: 4mm; }
.a-back .col { flex: 1; display: flex; flex-direction: column; min-width: 0; }
.a-back ul { list-style: none; margin-top: 1.8mm; display: grid; gap: 1.2mm; }
.a-back li { font-size: 7.8pt; line-height: 1.25; color: var(--ink); display: flex; gap: 1.6mm; align-items: baseline; }
.a-back li::before { content: ""; width: 1.3mm; height: 1.3mm; flex: none; background: var(--gold); transform: translateY(-0.2mm) rotate(45deg); }
.a-back .offer { margin-top: 2.6mm; font-size: 12pt; line-height: 1.05; color: var(--night); -webkit-text-stroke: 0.12px var(--night); }
.a-back .offer + .small { margin-top: 0.4mm; }
.a-back .contact { margin-top: auto; display: flex; gap: 2.4mm; align-items: baseline; }
.a-back .contact .web { font-size: 6.4pt; color: var(--gold); font-weight: 600; }
.a-back .side { width: 18mm; display: flex; flex-direction: column; align-items: center; text-align: center; }
.a-back .side .qr { width: 18mm; height: 18mm; }
.a-back .side .small { font-size: 5.6pt; margin-top: 1.2mm; line-height: 1.3; }

/* B: recomendado por */
.b-front h1 { margin-top: auto; font-size: 20pt; line-height: 1; color: var(--night); -webkit-text-stroke: 0.15px var(--night); }
.b-front p { margin-top: 2mm; font-size: 7pt; line-height: 1.38; color: var(--ink2); max-width: 62mm; }
.b-front .foot { margin-top: 3mm; padding-top: 1.8mm; border-top: 0.25mm solid var(--line); color: var(--night); font-weight: 600; }
.b-front .foot span:last-child { color: var(--gold); }
.b-back .top { display: flex; gap: 3.5mm; }
.b-back .stampcol { flex: 1; display: flex; flex-direction: column; gap: 1.2mm; }
.b-back .stamp { flex: 1; min-height: 17mm; border: 0.3mm dashed #b9b2a4; border-radius: 1.2mm; display: grid; place-items: end start;
  padding: 1.2mm 1.6mm; font-size: 5.2pt; color: #a29b8d; letter-spacing: 0.04em; }
.b-back .qrcol { display: flex; flex-direction: column; align-items: center; gap: 0.8mm; padding-top: 3.1mm; }
.b-back .qrcol span { font-size: 5.2pt; color: var(--ink2); }
.b-back .offer { margin-top: auto; font-size: 13pt; line-height: 1.02; color: var(--night); -webkit-text-stroke: 0.12px var(--night); }
.b-back .offer + .small { margin-top: 0.8mm; }
.b-back .contact { margin-top: 1.6mm; display: flex; justify-content: space-between; align-items: baseline; }
.b-back .contact .phone { font-size: 9pt; }
.b-back .contact .web { font-size: 6.4pt; font-weight: 600; color: var(--gold); }

/* C: o mini-quadro */
.board { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.6mm; }
.board .colh { font-size: 4.6pt; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: rgba(255,255,255,0.6);
  display: flex; justify-content: space-between; padding: 0 0.4mm 0.9mm; border-bottom: 0.2mm solid rgba(255,255,255,0.18); margin-bottom: 1mm; }
.board .on .colh { color: var(--gold-soft); border-color: var(--gold-soft); }
.board .job { background: rgba(255,255,255,0.08); border: 0.2mm solid rgba(255,255,255,0.14); border-radius: 0.9mm; padding: 1mm 1.2mm;
  margin-bottom: 1mm; }
.board .on .job { background: rgba(212,180,126,0.13); border-color: rgba(212,180,126,0.55); }
.board .plate { font-size: 5.2pt; font-weight: 700; letter-spacing: 0.06em; color: #fff; }
.board .what { font-size: 4.6pt; color: rgba(255,255,255,0.62); margin-top: 0.2mm; }
.board .due { font-size: 4.6pt; color: var(--gold-soft); margin-top: 0.2mm; font-weight: 600; }
.c-front h1 { margin-top: auto; font-size: 17pt; line-height: 1; color: #fff; -webkit-text-stroke: 0.15px #fff; }
.c-front h1 em { color: var(--gold-soft); -webkit-text-stroke: 0.15px var(--gold-soft); }
.c-front .foot { margin-top: 2.6mm; align-items: center; }
.c-front .foot .logo { height: 3.2mm; }
.c-front .foot span { color: rgba(255,255,255,0.72); letter-spacing: 0.06em; }
.c-back { padding: 0; flex-direction: row; }
.c-back .band { width: 25mm; flex: none; display: grid; place-items: center; padding-left: 2mm;
  background: radial-gradient(circle at 30% 20%, #1b4470 0%, var(--night) 60%, var(--night2) 100%); }
.c-back .band img { width: 13mm; }
.c-back .body { flex: 1; padding: 6mm 6mm 6mm 4.5mm; display: flex; flex-direction: column; }
.c-back .body p { margin-top: 1.4mm; font-size: 7.2pt; line-height: 1.32; color: var(--ink); }
.c-back .row { margin-top: auto; display: flex; gap: 3mm; align-items: flex-end; }
.c-back .row .qr { width: 15mm; height: 15mm; }
.c-back .row .phone { font-size: 10.5pt; }
.c-back .row .small { margin-top: 0.4mm; }
.c-back .row .web { margin-top: 1mm; font-size: 6.4pt; font-weight: 600; color: var(--gold); }
.c-back .offer { margin-top: 1.6mm; font-size: 6.4pt; font-weight: 600; color: var(--night); }
.d-back ul { list-style: none; margin-top: 1.6mm; display: grid; gap: 1mm; }
.d-back li { font-size: 7.2pt; line-height: 1.25; color: var(--ink); display: flex; gap: 1.6mm; align-items: baseline; white-space: nowrap; }
.d-back li::before { content: ""; width: 1.2mm; height: 1.2mm; flex: none; background: var(--gold); transform: translateY(-0.2mm) rotate(45deg); }
.d-back .offer { margin-top: 1.8mm; }
"""

A_FRONT = f"""
<div class="card navy a-front">
  <img class="logo" src="{LOGO_W}" alt="DriveCell">
  <h1 class="serif">Sabe quanto tem por cobrar <em>neste momento?</em></h1>
  <div class="foot"><span>Programa para oficinas</span><b>drivecell.pt</b></div>
</div>"""

A_BACK = f"""
<div class="card a-back">
  <div class="col">
    <span class="kicker">O DriveCell mostra-lhe</span>
    <ul>
      <li>Todos os carros num quadro</li>
      <li>As marcações da semana</li>
      <li>O que falta cobrar, cliente a cliente</li>
    </ul>
    <div class="offer serif">30 dias grátis, sem cartão.</div>
    <div class="small">No telemóvel ou no computador, sem instalar nada.</div>
    <div class="contact"><span class="phone">{PHONE_LABEL}</span><span class="web">drivecell.pt</span></div>
  </div>
  <div class="side">
    {qr_svg("A")}
    <span class="small">Aponte a câmara e fale connosco por WhatsApp</span>
  </div>
</div>"""

B_FRONT = f"""
<div class="card cream b-front">
  <img class="logo" src="{LOGO}" alt="DriveCell">
  <h1 class="serif">A oficina toda<br>num só ecrã.</h1>
  <p>Os carros em reparação, as marcações e o que falta cobrar. No telemóvel ou no computador.</p>
  <div class="foot"><span>{PHONE_LABEL}</span><span>drivecell.pt</span></div>
</div>"""

B_BACK = f"""
<div class="card b-back">
  <div class="top">
    <div class="stampcol">
      <span class="kicker">Recomendado por</span>
      <div class="stamp">carimbo ou nome da loja</div>
    </div>
    <div class="qrcol">{qr_svg("B")}<span>WhatsApp</span></div>
  </div>
  <div class="offer serif">Experimente 30 dias grátis.</div>
  <div class="small">Com os dados da sua oficina, sem cartão e sem compromisso.</div>
  <div class="contact"><span class="phone">{PHONE_LABEL}</span><span class="web">drivecell.pt</span></div>
</div>"""

C_FRONT = f"""
<div class="card navy c-front">
  <div class="board">
    <div><div class="colh"><span>Em espera</span><span>2</span></div>
      <div class="job"><div class="plate">AX-24-PL</div><div class="what">Revisão</div></div>
      <div class="job"><div class="plate">58-RT-11</div><div class="what">Travões</div></div></div>
    <div class="on"><div class="colh"><span>Em curso</span><span>1</span></div>
      <div class="job"><div class="plate">BG-07-QE</div><div class="what">Embraiagem</div></div></div>
    <div><div class="colh"><span>Concluída</span><span>1</span></div>
      <div class="job"><div class="plate">13-ML-90</div><div class="due">Por cobrar 412 €</div></div></div>
  </div>
  <h1 class="serif">A sua oficina, <em>num quadro.</em></h1>
  <div class="foot"><img class="logo" src="{LOGO_W}" alt="DriveCell"><span>drivecell.pt</span></div>
</div>"""

C_BACK = f"""
<div class="card c-back">
  <div class="band"><img src="{SYMBOL}" alt=""></div>
  <div class="body">
    <span class="kicker">Programa para oficinas</span>
    <p>Veja em que ponto está cada carro, as marcações da semana e o que falta cobrar.</p>
    <div class="offer">30 dias grátis, sem cartão.</div>
    <div class="row">
      {qr_svg("C")}
      <div>
        <div class="phone">{PHONE_LABEL}</div>
        <div class="small">WhatsApp ou chamada</div>
        <div class="web">drivecell.pt</div>
      </div>
    </div>
  </div>
</div>"""

# D: a frente e o desenho do C, com os pontos do verso do A.
D_BACK = f"""
<div class="card c-back d-back">
  <div class="band"><img src="{SYMBOL}" alt=""></div>
  <div class="body">
    <span class="kicker">O DriveCell mostra-lhe</span>
    <ul>
      <li>Todos os carros num quadro</li>
      <li>As marcações da semana</li>
      <li>O que falta cobrar, cliente a cliente</li>
    </ul>
    <div class="offer">30 dias grátis, sem cartão.</div>
    <div class="row">
      {qr_svg("D")}
      <div>
        <div class="phone">{PHONE_LABEL}</div>
        <div class="small">WhatsApp ou chamada</div>
        <div class="web">drivecell.pt</div>
      </div>
    </div>
  </div>
</div>"""

CARDS = {
    "a": ("O cartão-pergunta", A_FRONT, A_BACK),
    "b": ("Recomendado por", B_FRONT, B_BACK),
    "c": ("O mini-quadro", C_FRONT, C_BACK),
    "d": ("Mini-quadro com os pontos do A", C_FRONT, D_BACK),
}

FONTS = (
    '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700'
    '&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">'
)


def doc(css: str, body: str) -> str:
    return f'<!doctype html><html lang="pt-PT"><head><meta charset="utf-8">{FONTS}<style>{css}</style></head><body>{body}</body></html>'


# Pré-visualização: cada lado cortado a 85 × 55 mm (tira-se a sangria de 2 mm), frente à esquerda e verso à direita.
PREVIEW_CSS = CSS + """
@page { size: auto; }
html, body { background: #e9e6df; } body { padding: 8mm 9mm; width: max-content; }
.row3 { display: flex; align-items: center; gap: 6mm; margin-bottom: 7mm; }
.row3:last-child { margin-bottom: 0; }
.label { width: 30mm; font-size: 8pt; color: #3a4654; line-height: 1.35; }
.label b { display: block; font-size: 15pt; font-family: "Instrument Serif", Georgia, serif; font-weight: 400; color: #0d2c4a; }
.cut { width: 85mm; height: 55mm; overflow: hidden; border-radius: 0.8mm; box-shadow: 0 0.8mm 2.4mm rgba(0,0,0,0.16); }
.cut > .card { margin: -2mm; }
"""
preview = doc(
    PREVIEW_CSS,
    "".join(
        f'<div class="row3"><div class="label"><b>{key.upper()}</b>{name}</div>'
        f'<div class="cut">{front}</div><div class="cut">{back}</div></div>'
        for key, (name, front, back) in CARDS.items()
    ),
)

tmp = HERE / ".build"
tmp.mkdir(exist_ok=True)
for key, (_, front, back) in CARDS.items():
    (tmp / f"cartao-{key}.html").write_text(doc(CSS, front + back), encoding="utf-8")
(tmp / "preview.html").write_text(preview, encoding="utf-8")

RENDER = r"""
import { createRequire } from "node:module";
const require = createRequire(process.argv[2] + "/package.json");
const { chromium } = require("playwright");
const dir = process.argv[3];
const browser = await chromium.launch();
const open = async (name, scale) => {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: scale });
  await page.goto("file://" + dir + "/" + name + ".html", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const over = await page.evaluate(() => [...document.querySelectorAll(".card")]
    .filter(el => el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1).map(el => el.className));
  if (over.length) console.log("ATENÇÃO: o conteúdo não cabe em", name, over);
  return page;
};
for (const key of process.argv[4].split(",")) {
  const page = await open("cartao-" + key, 2);
  await page.pdf({ path: dir + "/cartao-" + key + ".pdf", printBackground: true, preferCSSPageSize: true });
}
const page = await open("preview", 3);
await page.locator("body").screenshot({ path: dir + "/preview.png" });
await browser.close();
"""
(tmp / "render.mjs").write_text(RENDER, encoding="utf-8")
subprocess.run(["node", str(tmp / "render.mjs"), str(REPO), str(tmp), ",".join(CARDS)], check=True)

for key in CARDS:
    (tmp / f"cartao-{key}.pdf").replace(HERE / f"cartao-{key}-grafica.pdf")
(tmp / "preview.png").replace(HERE / "cartoes-preview.png")
print("Gerado:", ", ".join(f"cartao-{k}-grafica.pdf" for k in CARDS), "(89 × 59 mm, com sangria) e cartoes-preview.png")

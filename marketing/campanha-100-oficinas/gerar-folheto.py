"""
Folheto A5 da campanha das 100 oficinas (HTML → PDF com o Playwright do projeto).

Uso (a partir da raiz do repositório):
  python3 -m venv /tmp/folheto-venv && /tmp/folheto-venv/bin/pip install qrcode pillow
  /tmp/folheto-venv/bin/python marketing/campanha-100-oficinas/gerar-folheto.py

Opcional (variáveis de ambiente):
  FOLHETO_NOME="Pedro"                      → "Sou o Pedro, da DriveCell. Respondo eu."
  FOLHETO_FOTO=caminho/foto.jpg             → foto redonda no bloco de contacto
  FOLHETO_CAPTURA=caminho/captura.png       → captura da app (telemóvel, recortada) ao lado dos pontos

  FOLHETO_VERSO=a|b|c                       → opção de verso nos PDFs (por omissão "b")

Saída, nesta pasta:
  folheto-A5.pdf          frente e verso, A5
  folheto-A5-grafica.pdf  frente e verso com 3 mm de sangria (154 × 216 mm), para a gráfica
  folheto-A4-2x.pdf       2 por A4, frente numa folha e verso na outra (impressão em casa)
  folheto-A5-preview.png e folheto-verso-{a,b,c}-preview.png
A imagem do quadro (assets/app-quadro.png) vem da demo da Oficina Ferreira & Filhos, sem cursor nem selo DEMO.

Decisões (council de 06/11/2026): dizer logo o que é; título que bate com o cartão
"Por cobrar" da app; 3 pontos; fundo branco (impressão caseira, sem sangria); pedido leve
(vídeo de 1 minuto por WhatsApp); "você"; sem numeração (o registo está na folha Excel).
"""
import base64
import io
import mimetypes
import os
import subprocess
import urllib.parse
from pathlib import Path

import qrcode
from qrcode.constants import ERROR_CORRECT_L

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]

PHONE = "351913614963"
PHONE_LABEL = "913 614 963"
QR_MESSAGE = "Olá! Tenho interesse no DriveCell. (folheto)"
WA_URL = f"https://wa.me/{PHONE}?text={urllib.parse.quote(QR_MESSAGE)}"

NAME = os.environ.get("FOLHETO_NOME", "").strip()
PHOTO = os.environ.get("FOLHETO_FOTO", "").strip()
SHOT = os.environ.get("FOLHETO_CAPTURA", "").strip()


def data_uri(path: Path) -> str:
    mime = mimetypes.guess_type(path.name)[0] or "image/png"
    return f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode()


qr = qrcode.QRCode(error_correction=ERROR_CORRECT_L, box_size=12, border=3)
qr.add_data(WA_URL)
qr.make(fit=True)
buf = io.BytesIO()
qr.make_image(fill_color="#0d2c4a", back_color="white").save(buf, format="PNG")
qr_uri = "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()

logo_uri = data_uri(REPO / "public/logos/logo-full-color.png")
photo_html = f'<img class="photo" src="{data_uri(Path(PHOTO))}" alt="">' if PHOTO else ""
who_html = (
    f"<span class=\"who\">Sou o {NAME}, da DriveCell. Respondo eu.</span>"
    if NAME
    else "<span class=\"who\">Respondemos nós, não um robô.</span>"
)
shot_html = (
    f'<figure class="shot"><img src="{data_uri(Path(SHOT))}" alt="O quadro de ordens no telemóvel"></figure>'
    if SHOT
    else ""
)
body_class = "with-shot" if SHOT else "no-shot"

CSS = """
@page { size: A5; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
:root { --night: #0d2c4a; --gold: #b18d56; --gold-soft: #c9a66b; --ink: #0f1d2b; --ink2: #3a4654; --line: #d8d1c3; }
html, body { width: 148mm; height: 210mm; background: #fff; }
body { font-family: Inter, Arial, sans-serif; color: var(--ink); -webkit-print-color-adjust: exact; print-color-adjust: exact; }
/* Margem de segurança de 9 mm: a jato de tinta em papel normal não imprime até à borda. */
.page { width: 148mm; height: 210mm; padding: 9mm 10mm 8mm; display: flex; flex-direction: column; gap: 4.2mm; }
.brand { display: flex; align-items: baseline; gap: 2.2mm; border-bottom: 0.6mm solid var(--gold); padding-bottom: 2.6mm; }
.brand img { height: 7.5mm; width: auto; }
.brand span { font-size: 9pt; font-weight: 600; letter-spacing: 0.18em; text-transform: uppercase; color: var(--gold); }
.what { font-size: 10.5pt; font-weight: 600; color: var(--night); margin-top: -1.4mm; }
h1 { font-family: "Instrument Serif", Georgia, serif; font-weight: 400; font-size: 30pt; line-height: 1.02; color: var(--night); letter-spacing: -0.005em; -webkit-text-stroke: 0.25px var(--night); }
h1 em { color: var(--gold); -webkit-text-stroke: 0.25px var(--gold); }
.sub { font-size: 11pt; line-height: 1.4; color: var(--ink2); }
.middle { display: grid; gap: 5mm; align-items: center; }
.with-shot .middle { grid-template-columns: 1fr 52mm; }
ul { list-style: none; display: flex; flex-direction: column; gap: 3mm; }
li { display: flex; gap: 2.6mm; font-size: 10.5pt; line-height: 1.38; }
li::before { content: ""; flex: none; width: 4.4mm; height: 4.4mm; margin-top: 0.3mm; border-radius: 50%;
  background: var(--night) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23c9a66b' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12l5 5L20 7'/%3E%3C/svg%3E") center/62% no-repeat; }
li b { font-weight: 600; color: var(--night); }
.shot { margin: 0; }
.shot img { width: 100%; height: auto; display: block; border-radius: 3mm; border: 0.3mm solid var(--line); box-shadow: 0 1.5mm 4mm rgba(13,44,74,0.15); }
/* Oferta: só contorno, para não gastar tinta nem molhar o papel. */
.offer { border: 0.7mm solid var(--night); border-radius: 2mm; padding: 4mm 5mm; display: flex; flex-direction: column; gap: 1.4mm; }
.offer .big { font-family: "Instrument Serif", Georgia, serif; font-size: 20pt; line-height: 1.05; color: var(--night); -webkit-text-stroke: 0.2px var(--night); }
.offer .big em { color: var(--gold); }
.offer p { font-size: 9.5pt; line-height: 1.4; color: var(--ink2); }
.offer .small { font-size: 8.5pt; color: var(--ink2); border-top: 0.3mm solid var(--line); padding-top: 1.6mm; margin-top: 0.6mm; }
.contact { margin-top: auto; display: flex; flex-direction: column; gap: 3mm; border-top: 0.3mm solid var(--line); padding-top: 4mm; }
.contact h2 { font-family: "Instrument Serif", Georgia, serif; font-weight: 400; font-size: 19pt; line-height: 1.05; color: var(--night); -webkit-text-stroke: 0.2px var(--night); }
.contact h2 em { color: var(--gold); -webkit-text-stroke: 0.2px var(--gold); }
.choice { font-size: 10.5pt; line-height: 1.45; color: var(--ink2); }
.choice b { color: var(--night); font-weight: 600; }
.reach { display: flex; align-items: center; gap: 4.5mm; }
.qr { width: 27mm; height: 27mm; flex: none; }
.qr img { width: 100%; height: 100%; display: block; image-rendering: pixelated; }
.cta { display: flex; flex-direction: column; gap: 1.2mm; min-width: 0; }
.cta .phone { font-size: 19pt; font-weight: 700; color: var(--night); letter-spacing: 0.01em; line-height: 1.1; }
.cta .phone small { font-size: 9.5pt; font-weight: 500; color: var(--ink2); letter-spacing: 0; }
.cta .scan { font-size: 9pt; color: var(--ink2); }
.cta .who { font-size: 9pt; color: var(--gold); font-weight: 600; }
.photo { width: 24mm; height: 24mm; border-radius: 50%; object-fit: cover; border: 0.6mm solid var(--gold-soft); flex: none; }
.foot { font-size: 8pt; color: var(--ink2); display: flex; justify-content: space-between; }
.page { break-after: page; }

/* ---------- verso ---------- */
.back { gap: 5.4mm; }
.para { display: flex; align-items: flex-end; gap: 2.5mm; }
.para span { font-size: 8.5pt; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: var(--gold); padding-bottom: 0.6mm; }
.para i { flex: 1; height: 9mm; border-bottom: 0.35mm dashed #b9b2a4; }
.back h2 { margin-top: auto; font-family: "Instrument Serif", Georgia, serif; font-weight: 400; font-size: 28pt; line-height: 1.02; color: var(--night); -webkit-text-stroke: 0.22px var(--night); }
.back h2 em { color: var(--gold); -webkit-text-stroke: 0.22px var(--gold); }
.shot2 { position: relative; border-radius: 2.4mm; overflow: hidden; border: 0.3mm solid var(--line); box-shadow: 0 1.2mm 3.5mm rgba(13,44,74,0.12); background: #f7f8fa; }
.shot2 img { display: block; width: 100%; height: auto; }
.shot2::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 30%; background: linear-gradient(to bottom, rgba(247,248,250,0), #f7f8fa); }
.shot2.short { max-height: 48mm; }
.caption { font-size: 10pt; line-height: 1.4; color: var(--ink2); margin-top: -2mm; }
.caption b { color: var(--night); font-weight: 600; }
.steps3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; }
.steps3 div { border: 0.35mm solid var(--line); border-radius: 2mm; padding: 3.6mm 3.2mm; display: flex; flex-direction: column; gap: 1.4mm; }
.steps3 b, .stepsv b { display: inline-grid; place-items: center; width: 6mm; height: 6mm; border-radius: 50%; background: var(--night); color: #fff; font-size: 9pt; flex: none; }
.steps3 strong { font-size: 11pt; color: var(--night); line-height: 1.25; }
.steps3 span { font-size: 9.5pt; line-height: 1.38; color: var(--ink2); }
.kicker { font-size: 8.5pt; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: var(--gold); margin-bottom: -2.4mm; }
.stepsv { list-style: none; display: flex; flex-direction: column; gap: 4.2mm; }
.stepsv li::before { display: none; }
.stepsv li { display: flex; gap: 3.4mm; align-items: flex-start; }
.stepsv b { width: 8mm; height: 8mm; font-size: 11pt; background: var(--gold); color: var(--night); }
.stepsv p { font-size: 12.5pt; font-weight: 600; color: var(--night); line-height: 1.3; }
.stepsv p small { display: block; font-size: 10pt; font-weight: 400; color: var(--ink2); margin-top: 0.6mm; }
.chips { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.4mm; }
.chips span { background: #f4f1ea; border-radius: 2mm; padding: 3mm 3mm; font-size: 9pt; line-height: 1.35; color: var(--ink2); }
.chips b { display: block; color: var(--night); font-size: 10pt; margin-bottom: 0.4mm; }
.faq { display: flex; flex-direction: column; gap: 4.2mm; }
.faq div { border-left: 0.9mm solid var(--gold); padding-left: 3.2mm; }
.faq strong { display: block; font-size: 12pt; color: var(--night); line-height: 1.3; }
.faq span { display: block; font-size: 10.5pt; line-height: 1.4; color: var(--ink2); margin-top: 0.6mm; }
.backfoot { margin-top: auto; display: flex; align-items: center; gap: 4mm; border-top: 0.3mm solid var(--line); padding-top: 3.6mm; }
.backfoot .qr { width: 19mm; height: 19mm; }
.backfoot div { display: flex; flex-direction: column; gap: 0.8mm; }
.backfoot strong { font-size: 15pt; color: var(--night); line-height: 1.1; white-space: nowrap; }
.backfoot strong small { font-size: 8pt; font-weight: 500; color: var(--ink2); }
.backfoot span { font-size: 8.5pt; color: var(--ink2); }
.backfoot img.logo { height: 5mm; width: auto; margin-left: auto; align-self: flex-end; }
"""

flyer = f"""
<div class="page {body_class}">
  <div class="brand"><img src="{logo_uri}" alt="DriveCell"><span>Oficinas</span></div>
  <p class="what">Programa simples para gerir a oficina, no telemóvel ou no computador.</p>
  <h1>Que carros estão prontos? <em>Quanto tem por cobrar?</em></h1>
  <p class="sub">Veja tudo num relance, sem caderno nem quadro branco.</p>
  <div class="middle">
    <ul>
      <li><span><b>Todos os carros num quadro:</b> em espera, em curso, concluídos e entregues. A equipa toda vê o mesmo.</span></li>
      <li><span><b>Por cobrar:</b> quanto lhe devem, em quantas ordens e há quantos dias.</span></li>
      <li><span><b>Marcações da semana</b> no mesmo sítio. Sem instalar nada.</span></li>
    </ul>
    {shot_html}
  </div>
  <div class="offer">
    <div class="big">30 dias grátis, <em>com os dados da sua oficina.</em></div>
    <p>Nós passamos os seus clientes e viaturas e ensinamos a equipa. Sem cartão. Depois, 39 € por mês (IVA incluído), sem fidelização.</p>
    <p class="small">Funciona ao lado do seu programa de faturação.</p>
  </div>
  <div class="contact">
    <h2>Ficou interessado? <em>Nós mostramos.</em></h2>
    <p class="choice">Mande-nos uma mensagem ou ligue e diga como prefere: <b>recebe um vídeo de 1&nbsp;minuto</b> a mostrar o programa, ou <b>marcamos uma visita de 15&nbsp;minutos</b> à sua oficina para ver com os seus carros.</p>
    <div class="reach">
      <div class="qr"><img src="{qr_uri}" alt="QR para o WhatsApp"></div>
      <div class="cta">
        <span class="phone">{PHONE_LABEL} <small>WhatsApp ou chamada</small></span>
        <span class="scan">Aponte a câmara ao código e a conversa abre sozinha.</span>
        {who_html}
      </div>
      {photo_html}
    </div>
  </div>
  <div class="foot"><span>drivecell.pt</span><span>geral@drivecell.pt</span></div>
</div>
"""

app_uri = data_uri(HERE / "assets/app-quadro.png")
para_html = ""  # sem campo "Para": o nome da oficina vai escrito à mão no envelope
backfoot_html = f"""<div class="backfoot">
    <div class="qr"><img src="{qr_uri}" alt="QR para o WhatsApp"></div>
    <div><strong>{PHONE_LABEL} <small>WhatsApp ou chamada</small></strong><span>drivecell.pt · geral@drivecell.pt</span></div>
    <img class="logo" src="{logo_uri}" alt="DriveCell">
  </div>"""

# Três opções de verso; FOLHETO_VERSO=a|b|c escolhe a que vai para os PDFs (por omissão "b").
BACKS = {
    "a": f"""<div class="page back">
  {para_html}
  <h2>É assim que vê <em>a sua oficina.</em></h2>
  <div class="shot2"><img src="{app_uri}" alt="Quadro de ordens do DriveCell"></div>
  <p class="caption"><b>Cada carro é um cartão.</b> Quando o trabalho avança, arrasta-o para a coluna seguinte e a equipa toda vê o ponto da situação.</p>
  <div class="kicker">Começar é simples</div>
  <div class="steps3">
    <div><b>1</b><strong>Fale connosco</strong><span>Mensagem ou chamada. Mostramos em vídeo ou na sua oficina.</span></div>
    <div><b>2</b><strong>Nós preparamos tudo</strong><span>Passamos os seus clientes e viaturas e ensinamos a equipa.</span></div>
    <div><b>3</b><strong>30 dias grátis</strong><span>Sem cartão. No fim, decide se continua.</span></div>
  </div>
  {backfoot_html}
</div>""",
    "b": f"""<div class="page back">
  {para_html}
  <h2>Começar é <em>simples.</em></h2>
  <ol class="stepsv">
    <li><b>1</b><p>Fale connosco<small>Por mensagem ou chamada. Enviamos um vídeo ou vamos à sua oficina mostrar.</small></p></li>
    <li><b>2</b><p>Nós preparamos tudo<small>Passamos os seus clientes e viaturas, de um Excel ou de outro programa, e ensinamos a equipa.</small></p></li>
    <li><b>3</b><p>Use 30 dias grátis<small>Sem cartão. No fim, decide se continua.</small></p></li>
  </ol>
  <div class="shot2 short"><img src="{app_uri}" alt="Quadro de ordens do DriveCell"></div>
  <div class="chips">
    <span><b>Não passa faturas</b>Continua com o seu programa de faturação.</span>
    <span><b>Sem instalar nada</b>Abre no telemóvel ou no computador.</span>
    <span><b>Os dados são seus</b>Exporta para Excel quando quiser.</span>
  </div>
  {backfoot_html}
</div>""",
    "c": f"""<div class="page back">
  {para_html}
  <h2>O que as oficinas <em>nos perguntam.</em></h2>
  <div class="faq">
    <div><strong>Tenho de trocar o programa de faturação?</strong><span>Não. O DriveCell não passa faturas: continua a faturar como hoje.</span></div>
    <div><strong>Tenho de instalar alguma coisa?</strong><span>Não. Abre no telemóvel ou no computador, como um site.</span></div>
    <div><strong>E os clientes que já tenho?</strong><span>Nós passamos os seus clientes e viaturas, de um Excel ou de outro programa.</span></div>
    <div><strong>E se não gostar?</strong><span>Não há fidelização. Os dados são seus e pode exportá-los para Excel.</span></div>
  </div>
  <div class="shot2"><img src="{app_uri}" alt="Quadro de ordens do DriveCell"></div>
  {backfoot_html}
</div>""",
}
VERSO = os.environ.get("FOLHETO_VERSO", "b").strip().lower()
back = BACKS[VERSO]

head = (
    '<meta charset="utf-8"><link rel="preconnect" href="https://fonts.googleapis.com">'
    '<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">'
)
def doc(css: str, body: str) -> str:
    return f"<!doctype html><html lang=\"pt-PT\"><head>{head}<style>{css}</style></head><body>{body}</body></html>"


# A5 frente e verso (2 páginas).
a5 = doc(CSS, flyer + back)

# Para a gráfica: 3 mm de sangria à volta (fundo branco, nada chega à borda).
print_css = CSS.replace("@page { size: A5; margin: 0; }", "@page { size: 154mm 216mm; margin: 0; }").replace(
    "html, body { width: 148mm; height: 210mm; background: #fff; }",
    "html, body { width: 154mm; background: #fff; } .bleed { width: 154mm; height: 216mm; padding: 3mm; break-after: page; }",
)
printdoc = doc(print_css, f'<div class="bleed">{flyer}</div><div class="bleed">{back}</div>')

# A4 deitado com 2 folhetos lado a lado (frente numa folha, verso na outra), para imprimir em casa.
a4_css = CSS.replace("@page { size: A5; margin: 0; }", "@page { size: A4 landscape; margin: 0; }").replace(
    "html, body { width: 148mm; height: 210mm; background: #fff; }",
    "html, body { width: 297mm; background: #fff; } .sheet { display: flex; width: 297mm; height: 210mm; break-after: page; }"
    " .sheet > .page { break-after: auto; }"
    # Linha de corte sem ocupar espaço (uma borda tiraria 0,2 mm ao 2.º folheto e mudava as quebras de linha).
    " .sheet > .page + .page { box-shadow: inset 0.25mm 0 0 #c8c8c8; }",
)
a4 = doc(a4_css, f'<div class="sheet">{flyer}{flyer}</div><div class="sheet">{back}{back}</div>')

tmp = HERE / ".build"
tmp.mkdir(exist_ok=True)
(tmp / "a5.html").write_text(a5, encoding="utf-8")
(tmp / "print.html").write_text(printdoc, encoding="utf-8")
(tmp / "a4.html").write_text(a4, encoding="utf-8")
for key, html in BACKS.items():
    (tmp / f"verso-{key}.html").write_text(doc(CSS, html), encoding="utf-8")
(tmp / "frente.html").write_text(doc(CSS, flyer), encoding="utf-8")

RENDER = r"""
import { createRequire } from "node:module";
const require = createRequire(process.argv[2] + "/package.json");
const { chromium } = require("playwright");
const dir = process.argv[3];
const browser = await chromium.launch();
const open = async (name, vw, vh) => {
  const page = await browser.newPage({ viewport: { width: vw, height: vh }, deviceScaleFactor: 2 });
  await page.goto("file://" + dir + "/" + name + ".html", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const over = await page.evaluate(() => [...document.querySelectorAll(".page")].some(p => p.scrollHeight > p.clientHeight + 1));
  if (over) console.log("ATENÇÃO: o conteúdo não cabe em", name);
  return page;
};
for (const [name, opts] of [["a5", { format: "A5" }], ["print", {}], ["a4", { format: "A4", landscape: true }]]) {
  const page = await open(name, 1123, 794);
  await page.pdf({ path: dir + "/" + name + ".pdf", printBackground: true, preferCSSPageSize: true, ...opts });
}
for (const name of ["frente", "verso-a", "verso-b", "verso-c"]) {
  const page = await open(name, 560, 794);
  await page.screenshot({ path: dir + "/" + name + ".png" });
}
await browser.close();
"""
(tmp / "render.mjs").write_text(RENDER, encoding="utf-8")
subprocess.run(["node", str(tmp / "render.mjs"), str(REPO), str(tmp)], check=True)

(tmp / "a5.pdf").replace(HERE / "folheto-A5.pdf")
(tmp / "print.pdf").replace(HERE / "folheto-A5-grafica.pdf")
(tmp / "a4.pdf").replace(HERE / "folheto-A4-2x.pdf")
(tmp / "frente.png").replace(HERE / "folheto-A5-preview.png")
for key in BACKS:
    (tmp / f"verso-{key}.png").replace(HERE / f"folheto-verso-{key}-preview.png")
print("WhatsApp do QR:", WA_URL)
print(f"Verso nos PDFs: opção {VERSO}")
print("Gerado: folheto-A5.pdf (frente e verso), folheto-A5-grafica.pdf (com 3 mm de sangria), folheto-A4-2x.pdf,")
print("        folheto-A5-preview.png e folheto-verso-{a,b,c}-preview.png")

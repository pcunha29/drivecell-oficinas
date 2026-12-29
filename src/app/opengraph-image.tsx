import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { storyCar, storyCardRows } from "@/content/homepage";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";

/** Imagem de partilha (WhatsApp, redes, Slack…). Gerada no build a partir deste ficheiro. */
export const alt = `${SITE_NAME} - ${SITE_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/* As mesmas cores de globals.css: aqui não há classes nem variáveis de CSS. */
const NIGHT = "#0d2c4a";
const GOLD = "#c9a66b";
const GOLD_TINT = "#efe6d6";
const NIGHT_LINE = "rgba(13, 44, 74, 0.25)";

/** Metades da homepage: texto à esquerda, ficha do carro à direita. */
const MARGIN = 64;
const HALF = (size.width - MARGIN * 2 - 40) / 2;

/** Só as linhas que cabem numa linha de texto: em miniatura, o resto não se lê. */
const rows = storyCardRows.filter((row) => row.name !== "Trabalho" && row.name !== "Pronto");

export default async function OpengraphImage() {
  // Bitter (SIL Open Font License) em TTF: o gerador de imagens não lê a letra variável do site.
  const fonts = join(process.cwd(), "src/app/_og-fonts");
  const [regular, semibold, logo] = await Promise.all([
    readFile(join(fonts, "Bitter-Regular.ttf")),
    readFile(join(fonts, "Bitter-SemiBold.ttf")),
    readFile(join(process.cwd(), "public/logos/logo-full-white.png")),
  ]);
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        justifyContent: "space-between",
        padding: MARGIN,
        background: NIGHT,
        color: "#ffffff",
        fontFamily: "Bitter",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: HALF }}>
        <img src={logoSrc} width={272} height={40} alt="" />
        <div style={{ display: "flex", fontSize: 70, fontWeight: 600, lineHeight: 1.06, letterSpacing: -1.4 }}>
          {SITE_TAGLINE}
        </div>
        <div style={{ display: "flex", fontSize: 28, color: GOLD }}>drivecell.pt</div>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: HALF,
          padding: 36,
          background: GOLD_TINT,
          color: NIGHT,
        }}
      >
        <div
          style={{
            display: "flex",
            height: 142,
            overflow: "hidden",
            background: "#ffffff",
            border: `3px solid ${NIGHT}`,
            borderRadius: 12,
          }}
        >
          <div
            style={{
              display: "flex",
              width: 58,
              alignItems: "flex-end",
              justifyContent: "center",
              paddingBottom: 14,
              background: NIGHT,
              color: "#ffffff",
              fontSize: 32,
              fontWeight: 600,
            }}
          >
            P
          </div>
          <div
            style={{
              display: "flex",
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              fontSize: 84,
              fontWeight: 600,
            }}
          >
            {storyCar.plate.replaceAll("-", " ")}
          </div>
        </div>
        <div style={{ display: "flex", margin: "16px 0 18px", fontSize: 28 }}>{storyCar.model}</div>
        {rows.map((row) => (
          <div
            key={row.name}
            style={{
              display: "flex",
              flex: 1,
              alignItems: "center",
              borderTop: `1px solid ${NIGHT_LINE}`,
              fontSize: 26,
            }}
          >
            <div style={{ display: "flex", width: 150, flexShrink: 0 }}>{row.name}</div>
            <div style={{ display: "flex", fontWeight: 600 }}>{row.value}</div>
          </div>
        ))}
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Bitter", data: regular, style: "normal", weight: 400 },
        { name: "Bitter", data: semibold, style: "normal", weight: 600 },
      ],
    },
  );
}

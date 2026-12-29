import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

const track = vi.hoisted(() => vi.fn());
vi.mock("@vercel/analytics", () => ({ track }));

import { clickName, MAX_SAME_CLICK, resetSiteClicks, sitePage, trackSiteClick } from "@/lib/analytics/site";

beforeEach(() => {
  track.mockReset();
  resetSiteClicks();
});

describe("cliques do site (clique_site)", () => {
  it("envia o botão, a página e a fonte", () => {
    trackSiteClick("menu:precos", "/");
    expect(track).toHaveBeenCalledWith("clique_site", { botao: "menu:precos", pagina: "inicio", fonte: "direto" });
    trackSiteClick("modelos:ver-todos", "/modelos/folha-de-obra-oficina");
    expect(track.mock.lastCall?.[1]).toMatchObject({ pagina: "modelos/folha-de-obra-oficina" });
  });

  it("conta o mesmo botão na mesma página até ao limite, e cada página à parte", () => {
    for (let i = 0; i < MAX_SAME_CLICK + 3; i++) trackSiteClick("menu-telemovel:abrir", "/");
    expect(track).toHaveBeenCalledTimes(MAX_SAME_CLICK);
    trackSiteClick("menu-telemovel:abrir", "/precos");
    expect(track).toHaveBeenCalledTimes(MAX_SAME_CLICK + 1);
  });

  it("não envia nada sem nome, e um erro nunca chega à página", () => {
    trackSiteClick("", "/");
    expect(track).not.toHaveBeenCalled();
    track.mockImplementation(() => {
      throw new Error("sem rede");
    });
    expect(() => trackSiteClick("menu:precos", "/")).not.toThrow();
  });

  it("dá nomes simples às páginas e às perguntas", () => {
    expect(sitePage("/")).toBe("inicio");
    expect(sitePage("/precos/")).toBe("precos");
    expect(clickName("Os clientes marcam sozinhos?")).toBe("os-clientes-marcam-sozinhos");
    expect(clickName("Preciso de instalação, já?")).toBe("preciso-de-instalacao-ja");
    expect(clickName("x".repeat(90))).toHaveLength(60);
  });
});

/** Páginas públicas que são medidas. As de /conta e /auth não enviam estatísticas (ver site-analytics.tsx). */
const PUBLIC = [
  "src/app/(marketing)",
  "src/app/(auth)",
  "src/app/em-construcao",
  "src/app/sem-oficina",
  "src/components/marketing",
  "src/components/auth/login-form.tsx",
];

/** Componentes com evento próprio. */
const OWN_EVENT = ["demo-button.tsx", "example-link.tsx", "template-download-link.tsx", "tracked-contact-link.tsx"];

function tsxFiles(path: string): string[] {
  if (statSync(path).isFile()) return [path];
  return readdirSync(path).flatMap((name) => tsxFiles(join(path, name))).filter((file) => file.endsWith(".tsx"));
}

/** As etiquetas de abertura de tudo o que se carrega. Conta as chavetas, para não parar no ">" de uma função. */
function clickableTags(source: string): string[] {
  return [...source.matchAll(/<(?:a|Link|button|summary)(?=[\s>])/g)].map(({ index }) => {
    let depth = 0;
    for (let i = index; i < source.length; i++) {
      if (source[i] === "{") depth++;
      else if (source[i] === "}") depth--;
      else if (source[i] === ">" && depth === 0) return source.slice(index, i + 1);
    }
    return source.slice(index);
  });
}

describe("todos os botões do site contam nas estatísticas", () => {
  const files = PUBLIC.flatMap(tsxFiles).filter((file) => !OWN_EVENT.some((name) => file.endsWith(name)));

  it("encontra os botões do site", () => {
    expect(files.flatMap((file) => clickableTags(readFileSync(file, "utf8"))).length).toBeGreaterThan(25);
  });

  it.each(files)("%s", (file) => {
    const missing = clickableTags(readFileSync(file, "utf8")).filter(
      // "Saltar para o conteúdo" é uma ajuda de teclado, não um botão do site.
      (tag) => !tag.includes("data-clique=") && !tag.includes('href="#conteudo"'),
    );
    expect(missing).toEqual([]);
  });
});

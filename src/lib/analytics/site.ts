import { track } from "@vercel/analytics";
import { currentAttribution } from "./events";

/**
 * Cliques nos botões e ligações do site, para o painel da Vercel: evento `clique_site`, com o botão
 * (`data-clique`), a página e a fonte da visita. Quem ouve é o <SiteClicks>, num só sítio.
 *
 * Os botões que contam para o negócio têm evento próprio e não entram aqui, para não contarem duas vezes:
 * `exemplo_aberto` (ExampleLink), `cta_demonstracao` e `pedido_demonstracao` (DemoButton, TrackedContactLink),
 * `modelo_descarregado` (TemplateDownloadLink), `interessado_registado` e os do formulário dos dias grátis
 * (`formulario_aberto`, `formulario_enviado`, `formulario_erro`). "formulario:enviar" conta as tentativas.
 *
 * Nomes: "<zona>:<botao>", por exemplo "menu:precos". São sempre escritos no código, nunca o que a pessoa
 * escreveu. Mudar um nome parte o histórico.
 */

/** O mesmo botão na mesma página, no máximo 5 vezes por visita (abrir e fechar o menu, saltar entre vídeos). */
export const MAX_SAME_CLICK = 5;

const sent = new Map<string, number>();

/** Recomeça a contagem (testes). */
export function resetSiteClicks() {
  sent.clear();
}

/** "/" → "inicio"; "/modelos/folha-de-obra-oficina" → "modelos/folha-de-obra-oficina". */
export function sitePage(pathname: string): string {
  return pathname.replace(/^\/+|\/+$/g, "") || "inicio";
}

/** Um texto do site como nome de botão: "Preciso de instalar alguma coisa?" → "preciso-de-instalar-alguma-coisa". */
export function clickName(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function trackSiteClick(botao: string, pathname: string) {
  try {
    const pagina = sitePage(pathname);
    const key = `${pagina} ${botao}`;
    const times = sent.get(key) ?? 0;
    if (!botao || times >= MAX_SAME_CLICK) return;
    sent.set(key, times + 1);
    track("clique_site", { botao, pagina, fonte: currentAttribution().fonte });
  } catch {
    // Analytics nunca pode partir a navegação.
  }
}

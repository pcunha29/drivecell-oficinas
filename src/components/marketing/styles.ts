/**
 * Medidas e estilos do site público. A linguagem está explicada em LINGUAGEM-VISUAL.md, nesta pasta.
 *
 * Cinco tamanhos de letra: 64/40 título e preços, 44/32 secções e horas, 24/21 nomes, 18 texto, 16 pormenores.
 * Dois pesos: 400 e 600.
 */

/** Largura e margens de todas as páginas. */
export const coluna = "mx-auto w-full max-w-[1160px] px-5 md:px-8";

/**
 * Grelha única no computador: quatro colunas com 40 px entre elas.
 * `metades` são duas + duas, por isso tudo começa sempre na 1.ª, 2.ª, 3.ª ou 4.ª coluna.
 */
export const metades = "lg:grid-cols-2 lg:gap-x-10";

/** Linha com o nome na 1.ª coluna e o texto a partir da 2.ª. */
export const nomeETexto =
  "md:grid md:grid-cols-[240px_minmax(0,1fr)] md:items-baseline lg:grid-cols-[calc((100%+40px)/4)_minmax(0,1fr)]";

export const h1 =
  "m-0 text-[40px] leading-[1.08] font-semibold tracking-[-0.022em] text-balance md:text-[64px] md:leading-[1.04]";
export const h2 =
  "m-0 text-[32px] leading-[1.15] font-semibold tracking-[-0.018em] text-balance md:text-[44px] md:leading-[1.1]";
export const h3 = "m-0 text-[21px] leading-[1.3] font-semibold tracking-[-0.008em] text-balance md:text-[24px]";
export const texto = "m-0 text-[18px] leading-[1.6] text-pretty text-ink-2";
export const pequeno = "text-[16px] leading-[1.5]";

/** Espaço entre secções em fundo branco. */
export const entreSeccoes = "mt-20 md:mt-32";

const base =
  "inline-flex cursor-pointer items-center justify-center rounded-full border-0 text-center font-semibold no-underline transition-colors disabled:cursor-wait disabled:opacity-70";
/** Em fundo branco ou dourado. */
export const botao = `${base} bg-night text-white hover:bg-night-2`;
/** Em fundo azul-marinho. */
export const botaoDourado = `${base} bg-accent-soft text-night hover:bg-white`;
/** Segunda ação em fundo branco (ex.: "Continuar com Google"). */
export const botaoContorno = `${base} border border-solid border-night/60 bg-white text-night hover:border-night hover:bg-gold-tint`;
/** Segunda ação em fundo azul-marinho. */
export const botaoContornoEscuro = `${base} border border-solid border-white/60 bg-transparent text-white hover:bg-white hover:text-night`;
/** Tamanho normal, a toda a largura no telemóvel. */
export const botaoGrande =
  "min-h-14 px-7 text-[18px] whitespace-nowrap max-md:w-full max-md:px-3 max-[359px]:whitespace-normal";

export const ligacao =
  "inline-flex min-h-12 items-center underline decoration-1 underline-offset-[6px] hover:decoration-2";
/** Ligação no meio de um texto corrido. */
export const ligacaoTexto = "underline decoration-1 underline-offset-[5px] hover:decoration-2";

/** Formulários em fundo claro. */
export const rotulo = "text-[16px] leading-[1.5] font-semibold";
export const campo =
  "h-14 w-full rounded-[8px] border border-night/60 bg-white px-4 text-[18px] text-night placeholder:text-ink-muted aria-invalid:border-danger";
export const erroCampo = "m-0 text-[16px] leading-[1.5] text-danger";

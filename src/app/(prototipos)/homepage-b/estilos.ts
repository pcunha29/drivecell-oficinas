/**
 * Homepage B. Cinco tamanhos: 64/40 título, 44/32 secções e horas, 24/21 nomes, 18 texto, 16 pormenores.
 * Dois pesos: 400 e 600. Blocos grandes de cor da marca: azul-marinho, branco e dourado.
 */
export const coluna = "mx-auto w-full max-w-[1160px] px-5 md:px-8";

/**
 * Grelha única no computador: quatro colunas com 40 px entre elas.
 * `metades` são duas + duas, por isso tudo começa sempre na 1.ª, 2.ª, 3.ª ou 4.ª coluna.
 */
export const metades = "lg:grid-cols-2 lg:gap-x-10";
export const h1 = "m-0 text-[40px] leading-[1.08] font-semibold tracking-[-0.022em] text-balance md:text-[64px] md:leading-[1.04]";
export const h2 = "m-0 text-[32px] leading-[1.15] font-semibold tracking-[-0.018em] text-balance md:text-[44px] md:leading-[1.1]";
export const h3 = "m-0 text-[21px] leading-[1.3] font-semibold tracking-[-0.008em] text-balance md:text-[24px]";
export const texto = "m-0 text-[18px] leading-[1.6] text-pretty text-ink-2";
export const pequeno = "text-[16px] leading-[1.5]";

const base = "inline-flex items-center justify-center rounded-full font-semibold no-underline transition-colors whitespace-nowrap";
export const botao = `${base} bg-night text-white hover:bg-night-2`;
export const botaoDourado = `${base} bg-accent-soft text-night hover:bg-white`;
export const ligacao = "inline-flex min-h-12 items-center underline decoration-1 underline-offset-[6px] hover:decoration-2";

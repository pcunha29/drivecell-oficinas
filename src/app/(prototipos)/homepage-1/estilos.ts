import { cn } from "@/lib/utils";

/**
 * Medidas comuns. Cinco tamanhos de letra e dois pesos (400 e 500) na página toda:
 * 56/38 título e preço, 44/32 secções, 24/20 nomes, 18 texto, 16 legendas.
 */
export const coluna = "mx-auto w-full max-w-[960px] px-5 md:px-8";

/** Segunda margem, a mesma nos passos, nas setas, nos preços e no rodapé. */
export const duasMargens = "md:grid md:grid-cols-[240px_minmax(0,1fr)] lg:grid-cols-[280px_minmax(0,1fr)]";

/** Largura de leitura: cerca de 62 caracteres por linha. */
export const leitura = "max-w-[600px]";

export const h2 = "m-0 text-[32px] leading-[1.2] font-medium tracking-[-0.015em] text-balance text-ink md:text-[44px] md:leading-[1.15]";
export const nome = "m-0 text-[20px] leading-[1.35] font-medium text-ink lg:text-[24px]";
export const texto = "m-0 text-[18px] leading-[1.6] text-pretty text-ink-2";

const base =
  "inline-flex items-center justify-center rounded-[6px] font-medium no-underline transition-colors whitespace-nowrap";
export const botao = cn(base, "bg-night text-white hover:bg-night-2");
export const botaoClaro = cn(base, "bg-white text-night hover:bg-paper");

export const ligacao =
  "inline-flex min-h-12 items-center underline decoration-1 underline-offset-[5px] hover:decoration-2";

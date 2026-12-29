/**
 * Escala única da página: 5 tamanhos (48, 32, 20, 18, 16) e 2 pesos (400 e 600).
 * No telemóvel são 4: 32, 26, 18 e 16.
 */
export const contentor = "mx-auto w-full max-w-[1120px] px-5";

export const t = {
  titulo: "text-balance text-[32px] font-semibold leading-[1.15] tracking-[-0.01em] text-ink md:text-[48px] md:leading-[1.1]",
  seccao: "text-balance text-[26px] font-semibold leading-[1.2] tracking-[-0.005em] text-ink md:text-[32px]",
  citacao: "text-balance text-[26px] font-normal leading-[1.35] text-ink md:text-[32px]",
  entrada: "text-pretty text-[18px] leading-[1.5] text-ink-2 md:text-[20px]",
  termo: "text-[18px] font-semibold leading-[1.6] text-ink",
  texto: "text-pretty text-[18px] leading-[1.6] text-ink-2",
  nota: "text-pretty text-[16px] leading-[1.5] text-ink-muted",
};

/**
 * Grelha de 3 colunas: a 2.ª começa na mesma linha vertical que a coluna "Em curso" do quadro.
 * Termo na 1.ª, explicação nas outras duas.
 */
export const grelha = "md:grid md:grid-cols-3 md:gap-x-10";
export const linha = "max-w-[34rem]";
export const largo = `${linha} md:col-span-2`;

/** Um só botão principal. No bloco azul-marinho inverte as cores. */
const botaoBase =
  "inline-flex min-h-12 items-center justify-center whitespace-nowrap rounded-[6px] font-semibold leading-tight no-underline transition-colors";
export const botao = `${botaoBase} bg-night text-white hover:bg-night-2`;
export const botaoClaro = `${botaoBase} bg-white text-night hover:bg-on-dark`;

export const ligacao = "inline-flex min-h-12 items-center underline underline-offset-4";

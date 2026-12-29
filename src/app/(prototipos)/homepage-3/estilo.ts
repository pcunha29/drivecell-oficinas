/**
 * Medidas comuns da versão 3 (Documento).
 * Uma grelha de 296, 360 e 360 px, com intervalos de 32: título na primeira coluna,
 * conteúdo nas outras duas. Tudo na página começa numa dessas três margens.
 */
export const contentor = "mx-auto w-[calc(100%-48px)] max-w-[1080px] md:w-[calc(100%-64px)]";
export const grelha = "lg:grid lg:grid-cols-[296px_1fr_1fr] lg:gap-x-8";

/** Termo e explicação, dentro do conteúdo: as duas colunas da direita. */
export const par = "md:grid md:grid-cols-2 md:gap-x-8";

/** As aspas de abertura ficam fora da margem, para as letras alinharem com o resto. */
export const aspas = "indent-[-0.41em]";

export const titulo = "m-0 text-[22px] font-semibold leading-[1.3] text-balance text-ink lg:text-[24px]";

/** Botão principal. A cor vem em separado porque no bloco azul-marinho fica invertido. */
const botao = "inline-flex cursor-pointer items-center justify-center rounded-[4px] font-semibold no-underline transition-[background-color]";
export const botaoEscuro = `${botao} bg-[#0d2c4a] text-white [--focus-ring:#0d2c4a] hover:bg-[#143a5e]`;
export const botaoClaro = `${botao} bg-white text-[#0d2c4a] hover:bg-[#f4f1ea]`;

export const ligacao = "underline decoration-1 underline-offset-[5px] hover:decoration-2";

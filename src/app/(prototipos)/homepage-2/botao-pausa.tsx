/** Parar ou continuar o movimento. Igual no quadro e no vídeo, sempre no canto inferior esquerdo. */
export function BotaoPausa({
  parado,
  oQue,
  onClick,
  className = "",
}: {
  parado: boolean;
  oQue: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${parado ? "Continuar" : "Parar"} ${oQue}`}
      className={`inline-flex size-12 cursor-pointer items-center justify-center rounded-[6px] text-ink hover:text-ink-2 motion-reduce:hidden ${className}`}
    >
      <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        {parado ? <path d="M6 3.5v13l10.5-6.5z" /> : <path d="M5 4h3.5v12H5zM11.5 4H15v12h-3.5z" />}
      </svg>
    </button>
  );
}

"use client";

import { cn } from "@/lib/utils";

/** "Parar" / "Continuar", igual no quadro e no vídeo. Sem movimento, não aparece. */
export function BotaoParar({
  parado,
  onClick,
  alvo,
  className,
}: {
  parado: boolean;
  onClick: () => void;
  alvo: string;
  className?: string;
}) {
  const nome = parado ? "Continuar" : "Parar";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${nome} ${alvo}`}
      className={cn(
        "inline-flex min-h-12 cursor-pointer items-center border-0 bg-transparent p-0 text-[16px] text-ink-2 underline decoration-1 underline-offset-[5px] hover:decoration-2 motion-reduce:hidden",
        className,
      )}
    >
      {nome}
    </button>
  );
}

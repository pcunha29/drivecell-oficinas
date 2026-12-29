import { cn } from "@/lib/utils";

/** Chapa de matrícula portuguesa, nas cores da marca. O tamanho segue o tamanho da letra. */
export function Matricula({ valor, className }: { valor: string; className?: string }) {
  return (
    <span
      role="img"
      aria-label={`Matrícula ${valor}`}
      className={cn(
        "inline-flex items-stretch overflow-hidden rounded-[0.12em] border-[max(1.5px,0.04em)] border-night bg-white leading-none font-bold whitespace-nowrap text-night",
        className,
      )}
    >
      <span aria-hidden="true" className="flex w-[0.62em] shrink-0 flex-col items-center justify-between bg-night py-[0.14em]">
        <svg viewBox="0 0 24 24" className="w-[0.42em] fill-accent-soft">
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i * Math.PI) / 6;
            return <circle key={i} cx={(12 + 9 * Math.sin(a)).toFixed(2)} cy={(12 - 9 * Math.cos(a)).toFixed(2)} r="1.7" />;
          })}
        </svg>
        <span className="text-[0.36em] text-white">P</span>
      </span>
      <span aria-hidden="true" className="flex flex-1 items-center justify-center px-[0.22em] pt-[0.17em] pb-[0.15em] tracking-[0.02em] [word-spacing:0.02em]">
        {valor.replaceAll("-", " ")}
      </span>
    </span>
  );
}

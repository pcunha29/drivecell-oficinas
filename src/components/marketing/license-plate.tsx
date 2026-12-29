import { cn } from "@/lib/utils";

/** Estrelas da União Europeia: doze, em círculo. */
const STARS = Array.from({ length: 12 }, (_, i) => {
  const angle = (i * Math.PI) / 6;
  return { cx: (12 + 9 * Math.sin(angle)).toFixed(2), cy: (12 - 9 * Math.cos(angle)).toFixed(2) };
});

/** Chapa de matrícula portuguesa, nas cores da marca. O tamanho segue o tamanho da letra. */
export function LicensePlate({ value, className }: { value: string; className?: string }) {
  return (
    <span
      role="img"
      aria-label={`Matrícula ${value}`}
      className={cn(
        "inline-flex items-stretch overflow-hidden rounded-[0.12em] border-[max(1.5px,0.04em)] border-night bg-white leading-none font-bold whitespace-nowrap text-night",
        className,
      )}
    >
      <span aria-hidden="true" className="flex w-[0.62em] shrink-0 flex-col items-center justify-between bg-night py-[0.14em]">
        <svg viewBox="0 0 24 24" className="w-[0.42em] fill-accent-soft">
          {STARS.map((star) => (
            <circle key={`${star.cx}-${star.cy}`} {...star} r="1.7" />
          ))}
        </svg>
        <span className="text-[0.36em] text-white">P</span>
      </span>
      <span aria-hidden="true" className="flex flex-1 items-center justify-center px-[0.22em] pt-[0.17em] pb-[0.15em] tracking-[0.02em] [word-spacing:0.02em]">
        {value.replaceAll("-", " ")}
      </span>
    </span>
  );
}

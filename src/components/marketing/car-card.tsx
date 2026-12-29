import { storyCar, storyCardRows } from "@/content/homepage";
import { cn } from "@/lib/utils";
import { LicensePlate } from "./license-plate";
import { pequeno } from "./styles";

/**
 * Ficha do carro, em bege: matrícula, modelo e o que já se sabe até ao momento `moment` da história.
 * Decorativa: a informação está sempre em texto ao lado.
 */
export function CarCard({ moment, className }: { moment: number; className?: string }) {
  return (
    <div aria-hidden="true" className={cn("max-w-[440px] bg-gold-tint p-7 text-night", className)}>
      <div className="@container">
        <LicensePlate value={storyCar.plate} className="flex w-full text-[18.4cqw]" />
      </div>
      <p className="m-0 mt-4 text-[18px]">{storyCar.model}</p>
      <dl className={cn(pequeno, "m-0 mt-5")}>
        {storyCardRows.map((row) => (
          <div key={row.name} className="grid min-h-13 grid-cols-[92px_1fr] items-center gap-3 border-t border-night/25 py-2">
            <dt>{row.name}</dt>
            <dd
              className={cn(
                "m-0 font-semibold transition-opacity duration-300 motion-reduce:transition-none",
                row.from <= moment ? "opacity-100" : "opacity-0",
              )}
            >
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

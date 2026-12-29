import { cn } from "@/lib/utils";
import { carro } from "../_comum/historia";
import { Matricula } from "../_comum/matricula";
import { linha, pequeno } from "./estilos";
import css from "./ficha.module.css";

const ETAPAS = [
  ["Marcado", "quinta, 9:00"],
  ["Em curso", "pastilhas e discos"],
  ["Concluído", "15:30"],
  ["Entregue", "18:10"],
  ["Pago", carro.total],
];

/** A matrícula em grande e o caminho do carro por baixo: é a imagem da página. */
export function Ficha({ className }: { className?: string }) {
  return (
    <figure className={cn("m-0", className)}>
      {/* A letra segue a largura da coluna, para a matrícula caber sempre. */}
      <div className="@container">
        <Matricula valor={carro.matricula} className="flex w-full text-[17.4cqw]" />
      </div>
      <ol className="m-0 mt-5 list-none p-0">
        {ETAPAS.map(([estado, pormenor], i) => (
          <li
            key={estado}
            style={{ "--i": i } as React.CSSProperties}
            className={cn(css.etapa, "flex items-center gap-3.5 border-b py-3 text-[18px] leading-[1.4]", linha)}
          >
            <span aria-hidden="true" className="relative size-5 shrink-0 border-2 border-current">
              <svg viewBox="0 0 20 20" className={cn(css.visto, "absolute -top-0.5 -left-0.5 size-5 bg-accent-soft")}>
                <path d="M4.5 10.5l3.6 3.6 7.4-8" fill="none" stroke="var(--color-night)" strokeWidth="2.4" />
              </svg>
            </span>
            <span className="font-semibold">{estado}</span>
            <span className="ml-auto text-right tabular-nums">{pormenor}</span>
          </li>
        ))}
      </ol>
      <figcaption className={cn(pequeno, "mt-3 text-ink-muted")}>
        {carro.modelo} do {carro.dono}, dados de exemplo
      </figcaption>
    </figure>
  );
}

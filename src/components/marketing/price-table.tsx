import { PRICE_LABEL, YEARLY_FREE_LABEL } from "@/lib/pricing";
import { cn } from "@/lib/utils";

const PLANS = [
  { name: "Mensal", price: PRICE_LABEL.monthly, period: "por mês", highlight: null, detail: null },
  {
    name: "Anual",
    price: PRICE_LABEL.yearly,
    period: "por ano",
    highlight: YEARLY_FREE_LABEL,
    // Espaços que não partem a linha: nem entre o valor e o "€", nem em "por mês".
    detail: `equivale a ${PRICE_LABEL.yearlyPerMonth.replace(" ", "\u00A0")} por\u00A0mês`,
  },
];

/** Mensal e anual lado a lado, em fundo dourado. `detailed` junta quanto dá o anual por mês (página de preços). */
export function PriceTable({ detailed }: { detailed?: boolean }) {
  return (
    // self-start: o quadro acaba nos preços, sem esticar até à altura do texto ao lado.
    <div className="grid grid-cols-2 self-start border-y border-night/40 text-[18px] leading-[1.6]">
      {PLANS.map((plan, i) => (
        <div key={plan.name} className={cn("py-6 md:py-8", i > 0 && "border-l border-night/40 pl-[19px]")}>
          <h3 className="m-0 text-[18px] leading-[1.6] font-normal">{plan.name}</h3>
          <p className="m-0 mt-1 text-[40px] leading-[1.08] font-semibold tracking-[-0.022em] whitespace-nowrap md:text-[64px] md:leading-[1.04]">
            {plan.price}
          </p>
          <p className="m-0 mt-2">
            {plan.period}
            {plan.highlight && <span className="block font-semibold">{plan.highlight}</span>}
            {detailed && plan.detail && <span className="block">{plan.detail}</span>}
          </p>
        </div>
      ))}
    </div>
  );
}

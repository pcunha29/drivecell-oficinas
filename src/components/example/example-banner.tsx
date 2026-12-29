"use client";

import { usePathname } from "next/navigation";
import { DemoButton } from "@/components/marketing/demo-button";
import { TRIAL_WHATSAPP_TEXT } from "@/lib/contact";
import { EXAMPLE_PATH } from "@/lib/example/mode";
import { pageContainer } from "@/lib/layout";
import { PRICING } from "@/lib/pricing";
import { cn } from "@/lib/utils";

/** O que experimentar em cada ecrã. */
const HINTS: Record<string, string> = {
  "": "Toca num carro para abrir a ordem, ou arrasta-o para outra coluna.",
  marcacoes: "Toca num horário livre para marcar um carro.",
  clientes: "Abre um cliente para veres os carros dele.",
  viaturas: "Procura uma matrícula e toca no lápis para veres o que já foi feito ao carro.",
  faturacao: "Vês o que faturaste, o que falta receber e quanto ganhaste. Em cima mudas de ano e de mês.",
};

/** Faixa por baixo do cabeçalho: diz que é um exemplo, dá uma ideia do que experimentar e leva ao contacto. */
export function ExampleBanner() {
  const screen = usePathname()
    .slice(EXAMPLE_PATH.length + 1)
    .split("/")[0];
  return (
    <aside aria-label="Oficina de exemplo" className="bg-night text-white">
      <div
        className={cn(
          pageContainer,
          "grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 py-2.5 text-base leading-normal md:grid-cols-[auto_1fr_auto] md:gap-x-6",
        )}
      >
        <strong className="font-semibold">Oficina de exemplo</strong>
        <p className="m-0 text-[15px] leading-snug text-on-dark max-md:order-last max-md:col-span-2 md:text-base">
          Mexe à vontade, nada fica guardado. {HINTS[screen] ?? HINTS[""]}
        </p>
        <DemoButton
          origin="exemplo"
          label={`Pedir ${PRICING.trialDays} dias grátis`}
          message={TRIAL_WHATSAPP_TEXT}
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-accent-soft px-4 text-[15px] font-semibold whitespace-nowrap text-night no-underline transition-colors hover:bg-white md:px-5 md:text-base"
        />
      </div>
    </aside>
  );
}

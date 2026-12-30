"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { DemoButton } from "@/components/marketing/demo-button";
import { EXAMPLE_WHATSAPP_TEXT } from "@/lib/contact";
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

const pill =
  "inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full px-2 text-[15px] font-semibold whitespace-nowrap no-underline transition-colors min-[360px]:px-4 md:flex-none md:px-5 md:text-base";

/**
 * Faixa por baixo do cabeçalho: diz que é um exemplo, dá uma ideia do que experimentar e tem sempre à vista
 * o caminho para o contacto e a volta ao site. No telemóvel só os botões ficam presos ao topo; o texto desliza.
 */
export function ExampleBanner() {
  const screen = usePathname()
    .slice(EXAMPLE_PATH.length + 1)
    .split("/")[0];
  const text = (
    <>
      <strong className="font-semibold text-white">Oficina de exemplo.</strong> Mexe à vontade: ao recarregar a página, volta tudo ao início.{" "}
      {HINTS[screen] ?? HINTS[""]}
    </>
  );
  return (
    <>
      <aside aria-label="Oficina de exemplo" className="sticky top-14 z-20 bg-night text-white md:top-16 [@media(max-height:500px)]:static">
        <div className={cn(pageContainer, "flex items-center gap-2 py-1.5 md:gap-8 md:py-2.5")}>
          <p className="m-0 flex-1 text-base leading-snug text-on-dark max-md:hidden">{text}</p>
          <div className="flex flex-1 gap-2 md:flex-none md:gap-3">
            <Link
              href="/"
              data-medir="voltar_ao_site:faixa"
              className={cn(pill, "border border-white/60 text-white hover:bg-white hover:text-night")}
            >
              <ArrowLeft className="size-4 shrink-0" aria-hidden />
              Voltar ao site
            </Link>
            <DemoButton
              origin="exemplo"
              data-medir="pedir_dias"
              label={`Pedir ${PRICING.trialDays} dias grátis`}
              message={EXAMPLE_WHATSAPP_TEXT}
              className={cn(pill, "bg-accent-soft text-night hover:bg-white")}
            />
          </div>
        </div>
      </aside>
      <div className="bg-night md:hidden">
        <p className={cn(pageContainer, "m-0 pt-1 pb-3 text-[15px] leading-snug text-on-dark")}>{text}</p>
      </div>
    </>
  );
}

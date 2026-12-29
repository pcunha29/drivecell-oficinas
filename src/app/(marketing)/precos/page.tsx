import type { Metadata } from "next";
import { ContactSection } from "@/components/marketing/contact-section";
import { DemoButton } from "@/components/marketing/demo-button";
import { FaqSection } from "@/components/marketing/faq-section";
import { PageHero } from "@/components/marketing/page-hero";
import { PriceTable } from "@/components/marketing/price-table";
import { StepList } from "@/components/marketing/step-list";
import { botao, botaoGrande, coluna, entreSeccoes, h2, metades } from "@/components/marketing/styles";
import { INVOICING_NOTE, PRICE_LABEL, PRICING, SETUP_NOTE, TRIAL_NOTE, YEARLY_FREE_LABEL } from "@/lib/pricing";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Preços do software para oficinas",
  alternates: { canonical: "/precos" },
  description:
    `Um preço, tudo incluído: ${PRICE_LABEL.monthly} por mês ou ${PRICE_LABEL.yearly} por ano, IVA incluído. Pede ${PRICING.trialDays} dias grátis do DriveCell Oficinas, sem cartão: configuramos a tua oficina e cancelas quando quiseres.`,
};

const INCLUDED = [
  "Ordens de reparação, clientes e viaturas sem limite",
  "Quadro de ordens com arrastar e largar",
  "Agenda de marcações, com as chegadas previstas das ordens",
  "Peças e mão de obra em cada ordem",
  "Controlo do que está pago e por pagar",
  "Faturação por mês e por ano, com margem opcional",
  "Computador, tablet e telemóvel",
  "Exportação de todos os dados",
  "Alojamento na UE com cópias de segurança diárias",
  "Conta criada por nós e formação inicial da equipa",
  "Suporte por email e WhatsApp",
] as const;

const START_STEPS = [
  {
    title: `Pedes os ${PRICING.trialDays} dias`,
    text: "Mandas mensagem por WhatsApp ou email. Perguntamos-te o nome da oficina, o teu email e o que usas hoje.",
  },
  {
    title: "Configuramos a oficina",
    text: "Criamos a conta da tua oficina e ensinamos a equipa a usar a app. Se quiseres, passamos para lá os clientes e viaturas que já tens.",
  },
  {
    title: "Experimentas e decides",
    text: `Usas a app ${PRICING.trialDays} dias com os dados da tua oficina, sem cartão. Só começam a contar no dia da formação. Se não continuares, a conta passa a só-leitura e os dados ficam guardados.`,
  },
] as const;

const FAQ = [
  {
    q: "Como pago?",
    a: "Por transferência bancária ou por cartão, com fatura emitida em cada período.",
  },
  {
    q: "Passa faturas?",
    a: `Não. ${INVOICING_NOTE}`,
  },
  {
    q: "Há fidelização?",
    a: "Não. Cancelas quando quiseres e manténs o acesso até ao fim do período pago.",
  },
  {
    q: "Há custo de configuração?",
    a: `Não. Criar a conta, ensinar a tua equipa (até ${PRICING.trainingHours} hora, à distância ou na oficina) e passar para a app os clientes e viaturas que já tens num Excel ou no teu programa de faturação está tudo incluído. Só se os dados estiverem em papel ou precisarem de muita limpeza é que te dizemos o preço antes, e decides tu.`,
  },
  {
    q: "Posso passar a anual?",
    a: `Sim, a qualquer momento, e ficas com ${YEARLY_FREE_LABEL}.`,
  },
  {
    q: "E se um pagamento falhar?",
    a: "Avisamos por email e damos-te tempo para regularizar. Continuas a trabalhar entretanto.",
  },
] as const;

export default function PrecosPage() {
  return (
    <>
      <PageHero
        title="Um preço, sem letras pequenas"
        lead={`Tudo incluído, IVA incluído. Experimentas ${PRICING.trialDays} dias com a tua oficina e só depois decides.`}
      />

      {/* Preço */}
      <section aria-labelledby="t-planos" className="bg-accent-soft">
        <div className={cn(coluna, metades, "grid gap-10 py-16 md:py-24")}>
          <h2 id="t-planos" className="sr-only">
            Mensal ou anual
          </h2>
          <PriceTable detailed />
          <div className="flex flex-col items-start gap-4 text-[18px] leading-[1.6]">
            <p className="m-0">
              <strong className="font-semibold">{TRIAL_NOTE}</strong> {SETUP_NOTE}
            </p>
            <p className="m-0">Sem fidelização: cancelas quando quiseres.</p>
            <DemoButton origin="precos" className={cn(botao, botaoGrande, "mt-4")} />
          </div>
        </div>
      </section>

      {/* O que está incluído */}
      <section aria-labelledby="t-incluido" className={cn(coluna, metades, entreSeccoes, "grid gap-y-8")}>
        <h2 id="t-incluido" className={h2}>
          Está tudo incluído
        </h2>
        <ul className="m-0 list-none border-t border-night/20 p-0 lg:mt-2">
          {INCLUDED.map((item) => (
            <li key={item} className="border-b border-night/20 py-3.5 text-[18px] leading-[1.5]">
              {item}
            </li>
          ))}
        </ul>
      </section>

      {/* Como começamos */}
      <section aria-labelledby="t-comecar" className={cn(coluna, entreSeccoes)}>
        <h2 id="t-comecar" className={h2}>
          Nós tratamos da configuração
        </h2>
        <StepList steps={START_STEPS} className="mt-8 md:mt-12" />
      </section>

      <FaqSection id="pagamentos" title="Pagamentos e cancelamento" items={FAQ} />

      <ContactSection />
    </>
  );
}

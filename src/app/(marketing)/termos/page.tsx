import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/page-hero";
import { coluna, h2, h3, pequeno, texto } from "@/components/marketing/styles";
import { TERMS_UPDATED_AT, TERMS_VERSION, privacySections, termsClauses } from "@/content/legal";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Termos e privacidade",
  alternates: { canonical: "/termos" },
  description:
    "Termos de serviço e política de privacidade da DriveCell Oficinas: período de experiência, preço e pagamento, cancelamento, dados dos teus clientes e os teus direitos ao abrigo do RGPD.",
};

/** "2026-11-06" → "6 de novembro de 2026" */
const updatedAt = new Intl.DateTimeFormat("pt-PT", { dateStyle: "long", timeZone: "UTC" }).format(new Date(TERMS_UPDATED_AT));

/** Espaço reservado ao saltar para uma âncora (no telemóvel o cabeçalho está preso em cima). */
const anchorOffset = "scroll-mt-20 lg:scroll-mt-8";

const TOC = [
  ...termsClauses.map((clause) => ({ id: clause.id, label: `${Number(clause.number)}. ${clause.title}` })),
  { id: "privacidade", label: "Política de privacidade" },
];

function TocLinks() {
  return (
    <ul className="m-0 list-none p-0">
      {TOC.map((item) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            data-clique={`indice:${item.id}`}
            className={cn(pequeno, "flex min-h-12 items-center decoration-1 underline-offset-[5px] hover:underline lg:min-h-11")}
          >
            {item.label}
          </a>
        </li>
      ))}
    </ul>
  );
}

function Clause({ id, title, body }: { id?: string; title: string; body: string }) {
  return (
    <div id={id} className={cn("border-t border-night/20 py-7", anchorOffset)}>
      <h3 className={h3}>{title}</h3>
      <p className={cn(texto, "mt-2 max-w-[38em]")}>{body}</p>
    </div>
  );
}

export default function TermosPage() {
  return (
    <>
      <PageHero title="Termos e privacidade" lead={`Versão ${TERMS_VERSION}, atualizada a ${updatedAt}.`} />

      {/* Índice na 1.ª coluna, texto a partir da 2.ª. */}
      <div className={cn(coluna, "my-12 grid gap-y-10 md:my-24 lg:grid-cols-4 lg:gap-x-10")}>
        <details className="group border-y border-night/20 lg:hidden">
          <summary
            data-clique="indice:abrir"
            className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 text-[18px] font-semibold [&::-webkit-details-marker]:hidden"
          >
            Índice
            <svg
              width="22"
              height="22"
              viewBox="0 0 22 22"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
              className="shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none"
            >
              <path d="M4 8l7 7 7-7" />
            </svg>
          </summary>
          <nav aria-label="Índice" className="pb-4">
            <TocLinks />
          </nav>
        </details>

        <div className="max-lg:hidden">
          <nav aria-label="Índice" className="sticky top-8">
            <TocLinks />
          </nav>
        </div>

        <div className="min-w-0 lg:col-span-3">
          <h2 className={cn(h2, "mb-6 md:mb-8")}>Termos de serviço</h2>
          {termsClauses.map((clause) => (
            <Clause key={clause.id} id={clause.id} title={`${Number(clause.number)}. ${clause.title}`} body={clause.body} />
          ))}

          <h2 id="privacidade" className={cn(h2, anchorOffset, "mt-12 mb-6 md:mt-16 md:mb-8")}>
            Política de privacidade
          </h2>
          {privacySections.map((section) => (
            <Clause key={section.title} title={section.title} body={section.body} />
          ))}
        </div>
      </div>
    </>
  );
}

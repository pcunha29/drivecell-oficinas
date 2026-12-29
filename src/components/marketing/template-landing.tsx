import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { MODELOS, type Modelo } from "@/content/modelos";
import type { TemplateFormat } from "@/lib/analytics/events";
import { whatsappUrl } from "@/lib/contact";
import { PRICING } from "@/lib/pricing";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { cn } from "@/lib/utils";
import { FaqSection } from "./faq-section";
import { PageHero } from "./page-hero";
import { StepList } from "./step-list";
import { botaoDourado, botaoGrande, coluna, entreSeccoes, h2, h3, ligacao, metades, pequeno, texto } from "./styles";
import { TemplateDownloadLink } from "./template-download-link";
import { ExampleLink } from "./example-link";
import { TrackedContactLink } from "./tracked-contact-link";

/**
 * Página de um modelo grátis (folha de obra, ordem de reparação, orçamento).
 * Textos em "você", como o resto do marketing fora da página principal.
 */

type Item = { title: string; text: string };

export type TemplateLandingProps = {
  modelo: Modelo;
  title: string;
  intro: string;
  imageAlt: string;
  downloads: Record<TemplateFormat, Item>;
  fieldsHeading: string;
  fields: Item[];
  stepsHeading: string;
  steps: Item[];
  note: ReactNode;
  pitch: { heading: string; text: string; whatsapp: string };
  faq: { q: string; a: string }[];
};

const FORMATS: { id: TemplateFormat; label: string }[] = [
  { id: "pdf", label: "PDF" },
  { id: "xlsx", label: "Excel" },
  { id: "docx", label: "Word" },
];

const DRIVECELL_POINTS = [
  "Todos os carros num quadro, de «em espera» a «entregue».",
  "Peças e horas na ordem de reparação, com o total calculado.",
  "O que está por cobrar, sempre à vista.",
  "O histórico de cada viatura, pela matrícula.",
];

export function templateMetadata(m: Modelo, title: string, description: string): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: m.path },
    openGraph: {
      title,
      description,
      type: "article",
      locale: "pt_PT",
      siteName: SITE_NAME,
      url: m.path,
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: SITE_NAME }],
    },
  };
}

export function TemplateLanding(props: TemplateLandingProps) {
  const { modelo: m } = props;
  const others = MODELOS.filter((o) => o.id !== m.id);
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Modelos grátis", item: `${SITE_URL}/modelos` },
      { "@type": "ListItem", position: 3, name: m.name, item: `${SITE_URL}${m.path}` },
    ],
  }).replace(/</g, "\\u003c");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />

      {/* O que é e os ficheiros */}
      <PageHero title={props.title} lead={props.intro}>
        <div>
          <ul aria-label="Descarregar o modelo" className="m-0 list-none border-b border-night-line p-0 lg:mt-1.5">
            {FORMATS.map((format) => (
              <li key={format.id} className="border-t border-night-line">
                <TemplateDownloadLink
                  modelo={m.id}
                  formato={format.id}
                  href={`/modelos/${m.file}.${format.id}`}
                  className="group flex items-center justify-between gap-4 py-4"
                >
                  <span className="flex flex-col">
                    <span className="text-[18px] leading-[1.5] font-semibold">{props.downloads[format.id].title}</span>
                    <span className={cn(pequeno, "text-on-dark-2")}>{props.downloads[format.id].text}</span>
                  </span>
                  <span className={cn(botaoDourado, "min-h-12 w-[104px] shrink-0 gap-2 text-[16px] group-hover:bg-white")}>
                    {format.label}
                    <DownloadIcon />
                  </span>
                </TemplateDownloadLink>
              </li>
            ))}
          </ul>
          <p className={cn(pequeno, "m-0 mt-4 text-on-dark-2")}>Grátis e sem registo.</p>
        </div>
      </PageHero>

      {/* O que deve ter: a folha fica ao lado enquanto se lê a lista */}
      <section aria-labelledby="t-campos" className={cn(coluna, "mt-16 md:mt-28")}>
        <h2 id="t-campos" className={cn(h2, "max-w-[20em]")}>
          {props.fieldsHeading}
        </h2>
        <div className={cn(metades, "mt-8 grid gap-y-10 md:mt-12")}>
          <div>
            <figure className="m-0 lg:sticky lg:top-8">
              <Image
                src={m.image.src}
                alt={props.imageAlt}
                width={m.image.width}
                height={m.image.height}
                sizes="(min-width: 1160px) 528px, (min-width: 1024px) 46vw, 100vw"
                className="h-auto w-full border border-line lg:max-h-[calc(100dvh-7rem)] lg:w-auto"
              />
              <figcaption className={cn(pequeno, "mt-3 text-ink-2")}>Exemplo preenchido, com dados inventados.</figcaption>
            </figure>
          </div>
          <ol className="m-0 list-none border-t border-night/20 p-0">
            {props.fields.map((f) => (
              <li key={f.title} className="border-b border-night/20 py-6">
                <h3 className={h3}>{f.title}</h3>
                <p className={cn(texto, "mt-2")}>{f.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Como usar */}
      <section aria-labelledby="t-usar" className={cn(coluna, entreSeccoes)}>
        <h2 id="t-usar" className={h2}>
          {props.stepsHeading}
        </h2>
        <StepList steps={props.steps} className="mt-8 md:mt-12" />
        <div className={cn(texto, "mt-8 max-w-[38em] md:ml-[240px] lg:ml-[calc((100%+40px)/4)]")}>{props.note}</div>
      </section>

      {/* Quando o papel deixa de chegar */}
      <section aria-labelledby="t-drivecell" className={cn(entreSeccoes, "bg-night text-white")}>
        <div className={cn(coluna, metades, "grid gap-10 py-16 md:py-24")}>
          <div>
            <h2 id="t-drivecell" className={h2}>
              {props.pitch.heading}
            </h2>
            <p className="m-0 mt-4 max-w-[33em] text-[18px] leading-[1.6] text-pretty text-on-dark">{props.pitch.text}</p>
          </div>
          <div className="lg:mt-2">
            <ul className="m-0 list-none border-b border-night-line p-0">
              {DRIVECELL_POINTS.map((point) => (
                <li key={point} className="border-t border-night-line py-3.5 text-[18px] leading-[1.5]">
                  {point}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col items-start gap-y-2">
              <TrackedContactLink
                channel="whatsapp"
                origin="modelos"
                href={whatsappUrl(props.pitch.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(botaoDourado, botaoGrande)}
              >
                Experimentar {PRICING.trialDays} dias grátis
              </TrackedContactLink>
              <ExampleLink origin="modelos" className={cn(ligacao, "text-[18px]")}>
                Experimentar numa oficina de exemplo, sem criar conta
              </ExampleLink>
            </div>
            <p className={cn(pequeno, "m-0 mt-2 text-on-dark-2")}>
              Com os seus clientes e sem cartão. A {SITE_NAME} não emite faturas: continua a usar o seu programa de
              faturação.
            </p>
          </div>
        </div>
      </section>

      <FaqSection id="perguntas" title="Sobre o modelo" items={props.faq} />

      {/* Outros modelos */}
      <section aria-labelledby="t-outros" className={cn(coluna, metades, entreSeccoes, "mb-20 grid gap-y-8 md:mb-32")}>
        <div>
          <h2 id="t-outros" className={h2}>
            Outros modelos grátis
          </h2>
          <Link href="/modelos" data-clique="modelos:ver-todos" className={cn(ligacao, "mt-3 text-[18px]")}>
            Ver todos os modelos
          </Link>
        </div>
        <ul className="m-0 list-none border-t border-night/20 p-0 lg:mt-2">
          {others.map((o) => (
            <li key={o.id} className="border-b border-night/20">
              <Link href={o.path} data-clique={`modelos:${o.id}`} className="group block py-6">
                <span className={cn(h3, "block decoration-1 underline-offset-[6px] group-hover:underline")}>{o.name}</span>
                <span className={cn(texto, "mt-2 block")}>{o.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function DownloadIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 2v8m0 0 3-3m-3 3L5 7M3 13h10" />
    </svg>
  );
}

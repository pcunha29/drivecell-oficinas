import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CarStory } from "@/components/marketing/car-story";
import { ContactSection } from "@/components/marketing/contact-section";
import { DemoButton } from "@/components/marketing/demo-button";
import { ExampleLink } from "@/components/marketing/example-link";
import { FaqSection } from "@/components/marketing/faq-section";
import { PageHero } from "@/components/marketing/page-hero";
import { PriceTable } from "@/components/marketing/price-table";
import {
  botao,
  botaoDourado,
  botaoGrande,
  coluna,
  entreSeccoes,
  h2,
  h3,
  ligacao,
  metades,
  pequeno,
  texto,
} from "@/components/marketing/styles";
import { TrackedContactLink } from "@/components/marketing/tracked-contact-link";
import { VideoSteps } from "@/components/marketing/video-steps";
import { faqs, faqTitle, features, featuresTitle, hero, pricing, story, testimonial, video, videoSteps } from "@/content/homepage";
import {
  CONTACT_EMAIL,
  CONTACT_PHONE,
  CONTACT_PHONE_LABEL,
  SHOW_WHATSAPP_TEXT,
  SOCIAL_LINKS,
  whatsappUrl,
} from "@/lib/contact";
import { PRICE_LABEL, PRICING } from "@/lib/pricing";
import { SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

// "Software" e "programa de gestão" são o que os donos de oficina pesquisam no Google.
const title = "Software para oficinas auto, simples e no telemóvel · DriveCell";
const description =
  "Programa de gestão para oficinas auto: marcações, ordens de reparação, clientes e pagamentos num só quadro, no computador ou no telemóvel. 30 dias grátis.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title,
    description,
    type: "website",
    locale: "pt_PT",
    siteName: "DriveCell Oficinas",
    // Ao definir openGraph aqui, a imagem de src/app/opengraph-image.tsx deixa de ser herdada: indica-se à mão.
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${SITE_NAME} - ${SITE_TAGLINE}` }],
  },
};

/** Dados estruturados (schema.org) para os motores de busca. */
const jsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organizacao`,
      name: "DriveCell",
      legalName: "Flachbau Unipessoal, Lda",
      url: SITE_URL,
      logo: `${SITE_URL}/logos/logo-full-color.png`,
      email: CONTACT_EMAIL,
      sameAs: [SOCIAL_LINKS.instagram, SOCIAL_LINKS.facebook],
      telephone: CONTACT_PHONE,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Paços de Ferreira",
        addressCountry: "PT",
      },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/#app`,
      name: SITE_NAME,
      description:
        SITE_TAGLINE +
        ". Marcações, ordens de reparação, clientes, viaturas e pagamentos num só sítio.",
      featureList: features.map((f) => f.title),
      url: SITE_URL,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      inLanguage: "pt-PT",
      publisher: { "@id": `${SITE_URL}/#organizacao` },
      offers: [
        {
          "@type": "Offer",
          name: "Mensal",
          price: String(PRICING.monthly),
          priceCurrency: "EUR",
          url: `${SITE_URL}/precos`,
        },
        {
          "@type": "Offer",
          name: "Anual",
          price: String(PRICING.yearly),
          priceCurrency: "EUR",
          url: `${SITE_URL}/precos`,
        },
      ],
    },
  ],
}).replace(/</g, "\\u003c");

/** Factos do topo, em linhas finas. */
const heroFacts: [string, React.ReactNode][] = [
  // Primeiro o que é grátis; o preço só depois.
  [`${PRICING.trialDays} dias grátis`, "Com os teus clientes"],
  ["Cartão ou instalação", "Não é preciso"],
  ["Depois", `${PRICE_LABEL.monthly} por mês`],
  [
    "Fala connosco",
    <TrackedContactLink
      key="telefone"
      channel="whatsapp"
      origin="hero"
      href={whatsappUrl(SHOW_WHATSAPP_TEXT)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`WhatsApp ${CONTACT_PHONE_LABEL}`}
      className={cn(ligacao, "-my-3")}
    >
      {CONTACT_PHONE_LABEL}
    </TrackedContactLink>,
  ],
];

const section = cn(coluna, "scroll-mt-20 lg:scroll-mt-8");

export default function LandingPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />

      <PageHero title={hero.title} lead={hero.lead} action={
          <>
            <ExampleLink origin="hero" className={cn(botaoDourado, botaoGrande)}>
              {hero.exampleButton}
            </ExampleLink>
            <p className={cn(pequeno, "m-0 mt-3 text-balance text-on-dark")}>{hero.exampleNote}</p>
          </>
        }
      >
        <dl className="m-0 text-[18px] leading-[1.5] lg:-mt-0.5">
          {heroFacts.map(([name, value]) => (
            <div key={name} className="flex items-baseline justify-between gap-4 border-t border-night-line py-3">
              <dt className="text-on-dark-2">{name}</dt>
              <dd className="m-0 text-right font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </PageHero>

      {/* A história de um carro */}
      <section aria-labelledby="t-historia" className={cn(section, "mt-16 md:mt-28")}>
        <h2 id="t-historia" className={h2}>
          {story.title}
        </h2>
        <p className={cn(texto, "mt-4 mb-8 max-w-[36em] md:mb-12")}>{story.lead}</p>
        <CarStory />
      </section>

      {/* Vídeos do programa */}
      <section aria-labelledby="t-video" className={cn(section, entreSeccoes)}>
        <h2 id="t-video" className={h2}>
          {video.title}
        </h2>
        <p className={cn(texto, "mt-4 max-w-[36em]")}>{video.lead}</p>
        <VideoSteps steps={videoSteps} className="mt-8 md:mt-12" />
        {/* No computador ocupa a linha toda: texto na 1.ª coluna, botão encostado à margem direita. */}
        <div className="mt-10 flex flex-col gap-6 border-t border-line pt-8 md:mt-14 md:flex-row md:items-center md:justify-between md:gap-10 md:pt-10">
          <div>
            <h3 className={h3}>{video.exampleTitle}</h3>
            <p className={cn(texto, "mt-2")}>{video.exampleLead}</p>
          </div>
          <ExampleLink origin="videos" className={cn(botao, botaoGrande, "shrink-0")}>
            {video.exampleButton}
          </ExampleLink>
        </div>
      </section>

      {/* Quem já usa */}
      <section aria-labelledby="t-testemunho" className={cn(entreSeccoes, "bg-night text-white")}>
        <figure className={cn(coluna, metades, "my-0 grid gap-10 py-16 md:py-24")}>
          <h2 id="t-testemunho" className="sr-only">
            {testimonial.title}
          </h2>
          <div className="flex flex-col justify-between gap-10">
            <blockquote className="m-0">
              <p className={h2}>“{testimonial.quote}”</p>
            </blockquote>
            <figcaption className={cn(pequeno, "flex flex-col gap-4")}>
              <Image
                src={testimonial.logo.src}
                alt={testimonial.client}
                width={testimonial.logo.width}
                height={testimonial.logo.height}
                sizes="134px"
                className="h-10 w-auto self-start"
              />
              <span className="text-on-dark-2">{testimonial.about}</span>
            </figcaption>
          </div>
          <div className="flex flex-col gap-6">
            {testimonial.supporting.map((quote) => (
              <blockquote key={quote} className="m-0 border-t border-night-line pt-6">
                <p className="m-0 text-[18px] leading-[1.6] text-on-dark">“{quote}”</p>
              </blockquote>
            ))}
          </div>
        </figure>
      </section>

      {/* Funcionalidades */}
      <section id="funcionalidades" aria-labelledby="t-funcionalidades" className={cn(section, entreSeccoes)}>
        <h2 id="t-funcionalidades" className={h2}>
          {featuresTitle}
        </h2>
        <dl className="m-0 mt-8 grid gap-x-10 gap-y-7 md:mt-12 md:grid-cols-2 md:gap-y-10 lg:grid-cols-4">
          {features.map((f) => (
            <div key={f.title}>
              <dt className="text-[18px] leading-[1.5] font-semibold">{f.title}</dt>
              <dd className={cn(texto, "mt-1")}>{f.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Preço */}
      <section id="precos" aria-labelledby="t-precos" className={cn(entreSeccoes, "scroll-mt-16 bg-accent-soft lg:scroll-mt-0")}>
        <div className={cn(coluna, "py-16 md:py-24")}>
          <h2 id="t-precos" className={h2}>
            {pricing.title}
          </h2>
          <div className={cn(metades, "mt-8 grid gap-10 md:mt-12")}>
            <PriceTable />
            <div className="flex flex-col gap-4 text-[18px] leading-[1.6]">
              {pricing.paragraphs.map((p) => (
                <p key={p} className="m-0">
                  {p}
                </p>
              ))}
              <Link href="/precos" data-clique="quanto-custa:precos" className={cn(ligacao, "self-start")}>
                {pricing.link}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <FaqSection
        id="perguntas"
        title={faqTitle}
        items={faqs}
        action={<DemoButton origin="perguntas" className={cn(botao, botaoGrande)} />}
      />

      <ContactSection />
    </>
  );
}

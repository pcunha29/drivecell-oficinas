import type { Metadata } from "next";
import { Commissioner } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { DrivecellLogo } from "@/components/brand/drivecell-logo";
import { TrackedContactLink } from "@/components/marketing/tracked-contact-link";
import { CONTACT_EMAIL, CONTACT_PHONE, mailtoUrl, SOCIAL_LINKS, whatsappUrl } from "@/lib/contact";
import { BotaoDemo } from "../_comum/botao-demo";
import {
  company,
  contact,
  faqIntro,
  faqs,
  features,
  featuresIntro,
  hero,
  pricing,
  questions,
  questionsIntro,
  steps,
  stepsIntro,
  testimonial,
} from "../_conteudo-curto";
import { Cabecalho } from "./cabecalho";
import { aspas, botaoClaro, botaoEscuro, contentor, grelha, ligacao, par, titulo } from "./estilo";
import { Passos } from "./passos";
import { Quadro } from "./quadro";

const letra = Commissioner({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = { title: "Homepage, versão 3" };

/** 913 614 963 */
const telefone = CONTACT_PHONE.replace("+351", "").replace(/(\d{3})(?=\d)/g, "$1\u00A0");

/** Título à esquerda, conteúdo à direita, com a primeira linha de ambos à mesma altura. */
function Seccao({
  id,
  nome,
  lado,
  topo,
  className = "mt-24 lg:mt-36",
  children,
}: {
  id: string;
  nome: string;
  lado?: ReactNode;
  /** Quando o conteúdo é uma figura, alinha pelo topo em vez de pela linha de texto. */
  topo?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-titulo`} className={`${contentor} scroll-mt-24 lg:scroll-mt-16 ${className}`}>
      <div className={`${grelha} ${topo ? "" : "lg:items-baseline"}`}>
        <div className={topo ? "lg:-mt-1.5" : ""}>
          <h2 id={`${id}-titulo`} className={titulo}>
            {nome}
          </h2>
          {lado}
        </div>
        <div className="mt-6 lg:col-span-2 lg:mt-0">{children}</div>
      </div>
    </section>
  );
}

/**
 * Termo numa coluna, explicação na outra: a mesma linha em toda a página.
 * `fala`: o que se diz entre aspas fica maior e em peso normal, como a citação do cliente.
 */
function Linhas({ itens, fala }: { itens: { termo: string; texto: string }[]; fala?: boolean }) {
  return (
    <dl className={`m-0 flex flex-col ${fala ? "gap-7 lg:gap-8" : "gap-6"}`}>
      {itens.map((i) => (
        <div key={i.termo} className={`${par} md:items-baseline`}>
          <dt className={fala ? `mb-1 text-[22px] leading-[1.35] text-ink md:mb-0 lg:text-[24px] ${aspas}` : "font-semibold text-ink"}>
            {i.termo}
          </dt>
          <dd className="m-0">{i.texto}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function Homepage3() {
  const [precoMes, ...restoPreco] = hero.price.replace("Nós ", "Nós\u00A0").split(",");
  // A frase inteira lê-se em "Como começo?"; junto ao preço fica só o que é preço.
  const planos = [pricing.monthly, pricing.yearly];

  return (
    <div
      className={`${letra.className} site min-h-screen bg-white text-[18px] leading-[1.6] text-ink-2 [color-scheme:light] [word-spacing:0.03em] [&_p]:text-pretty [&_dd]:text-pretty`}
    >
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-[#0d2c4a] focus:px-5 focus:py-3 focus:text-white"
      >
        Saltar para o conteúdo
      </a>
      <Cabecalho />

      <main id="conteudo" tabIndex={-1} className="outline-none">
        <section aria-labelledby="inicio-titulo" className={`${contentor} pt-10 lg:pt-[clamp(56px,14.3vh,128px)]`}>
          <h1
            id="inicio-titulo"
            className="m-0 text-[38px] font-semibold leading-[1.1] tracking-[-0.015em] text-balance text-ink md:text-[56px]"
          >
            {hero.title}
          </h1>
          <div className={`${grelha} mt-5 lg:mt-16`}>
            <div className="max-w-[560px] lg:-mt-1.5">
              <p className="m-0 lg:max-w-[272px] lg:text-wrap!">{hero.lead}</p>
              <BotaoDemo origin="hero" longo className={`${botaoEscuro} mt-7 min-h-14 px-7 max-sm:w-full max-sm:px-2 lg:mt-8`} />
              <p className="m-0 mt-5 lg:mt-6">
                <strong className="font-semibold text-ink">{precoMes}</strong>,{restoPreco.join(",")}
              </p>
            </div>
            <div className="mt-12 lg:col-span-2 lg:mt-0">
              <Quadro />
            </div>
          </div>
        </section>

        <Seccao id="tres-perguntas" nome={questionsIntro.title}>
          <Linhas fala itens={questions.map((p) => ({ termo: p.q, texto: p.a }))} />
        </Seccao>

        <Seccao id="como-funciona" nome={stepsIntro.title} topo>
          <Passos passos={steps} />
        </Seccao>

        <Seccao id="funcionalidades" nome={featuresIntro.title} lado={<p className="m-0 mt-3 lg:mt-4">{featuresIntro.text}</p>}>
          <Linhas itens={features.map((f) => ({ termo: f.title, texto: f.text }))} />
        </Seccao>

        <Seccao
          id="quem-ja-usa"
          nome={testimonial.title}
          lado={
            <>
              <Image
                src={testimonial.logo.src}
                alt={testimonial.client}
                width={testimonial.logo.width}
                height={testimonial.logo.height}
                className="mt-6 h-9 w-auto"
              />
              <p className="m-0 mt-3">{testimonial.about}</p>
            </>
          }
        >
          <blockquote className="m-0">
            <p className={`m-0 text-[28px] leading-[1.35] text-balance text-ink lg:text-[32px] ${aspas}`}>“{testimonial.quote}”</p>
          </blockquote>
          <div className="mt-8 flex max-w-[528px] flex-col gap-6 lg:mt-10">
            {testimonial.supporting.map((s) => (
              <blockquote key={s.topic} className="m-0">
                <p className={`m-0 ${aspas}`}>“{s.text}”</p>
              </blockquote>
            ))}
          </div>
        </Seccao>

        <Seccao id="precos" nome={pricing.title}>
          <dl className="m-0 grid grid-cols-2 gap-x-6 md:gap-x-8">
            {planos.map((p) => (
              <div key={p.label}>
                <dt className="font-semibold text-ink">{p.label}</dt>
                <dd className="m-0">
                  <span className="block text-[38px] font-semibold leading-[1.2] tracking-[-0.015em] text-ink md:text-[56px]">
                    {p.price}
                  </span>
                  <span className="block">{p.per}</span>
                  {"badge" in p && <span className="block font-semibold text-ink">{pricing.yearly.badge}</span>}
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex max-w-[528px] flex-col gap-5">
            <p className="m-0">
              {pricing.vat}. {pricing.text}
            </p>
            <p className="m-0">{pricing.setup}</p>
            <p className="m-0">{pricing.invoicing}</p>
            <Link href="/precos" className={`inline-flex min-h-12 items-center self-start text-ink ${ligacao}`}>
              {pricing.link}
            </Link>
          </div>
        </Seccao>

        <Seccao id="perguntas" nome={faqIntro.title} className="mt-16 lg:mt-24">
          <div className="divide-y divide-line">
            {faqs.map((f) => (
              <details key={f.q} className="group">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-3 font-semibold text-ink [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="shrink-0">
                    <path d="M2 10h16" />
                    <path d="M10 2v16" className="group-open:hidden" />
                  </svg>
                </summary>
                <div className="flex max-w-[528px] flex-col gap-4 pb-6">
                  <p className="m-0">{f.a}</p>
                </div>
              </details>
            ))}
          </div>
        </Seccao>

        <section id="contacto" aria-labelledby="contacto-titulo" className="mt-24 scroll-mt-16 bg-night py-16 text-on-dark lg:mt-36 lg:scroll-mt-0 lg:py-24">
          <div className={`${contentor} ${grelha} lg:items-baseline`}>
            <h2 id="contacto-titulo" className={`${titulo} text-white!`}>
              {contact.title}
            </h2>
            <div className="mt-3 lg:col-span-2 lg:mt-0">
              <p className="m-0 max-w-[528px]">{contact.text}</p>
              <div className="mt-8 flex flex-col gap-3 md:grid md:grid-cols-2 md:items-center md:gap-x-8">
                <TrackedContactLink
                  channel="whatsapp"
                  origin="bloco-contacto"
                  href={whatsappUrl(contact.whatsappText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${botaoClaro} min-h-14 px-6`}
                >
                  WhatsApp {telefone}
                </TrackedContactLink>
                <TrackedContactLink
                  channel="email"
                  origin="bloco-contacto"
                  href={mailtoUrl(contact.emailSubject)}
                  className={`inline-flex min-h-14 items-center self-start text-white ${ligacao}`}
                >
                  {CONTACT_EMAIL}
                </TrackedContactLink>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Rodape />
    </div>
  );
}

function Rodape() {
  const colunas = [
    [
      { href: "/modelos", label: "Modelos grátis" },
      { href: "/termos", label: "Termos" },
      { href: "/termos#privacidade", label: "Privacidade" },
    ],
    [
      { href: mailtoUrl(), label: "Contacto" },
      { href: whatsappUrl(), label: "WhatsApp" },
      { href: SOCIAL_LINKS.instagram, label: "Instagram" },
      { href: SOCIAL_LINKS.facebook, label: "Facebook" },
    ],
  ];
  const classe = "flex min-h-12 items-center underline-offset-[5px] hover:underline";
  return (
    <footer className="bg-night pb-12 pt-8 text-[16px] text-on-dark-2 lg:pb-16">
      <div className={`${contentor} ${grelha}`}>
        <div>
          <DrivecellLogo variant="white" height={22} className="lg:h-12" />
          <address className="mt-4 not-italic lg:mt-2">
            {company.map((c) => (
              <span key={c} className="block">
                {c}
              </span>
            ))}
          </address>
        </div>
        <nav aria-label="Rodapé" className="mt-6 grid grid-cols-2 gap-x-6 md:gap-x-8 lg:col-span-2 lg:mt-0">
          {colunas.map((links) => (
            <ul key={links[0].label} className="m-0 list-none p-0">
              {links.map((l) => (
                <li key={l.label}>
                  {l.href.startsWith("/") ? (
                    <Link href={l.href} className={classe}>
                      {l.label}
                    </Link>
                  ) : (
                    <a
                      href={l.href}
                      className={classe}
                      {...(l.href.startsWith("https://") && { target: "_blank", rel: "noopener noreferrer" })}
                    >
                      {l.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          ))}
        </nav>
      </div>
    </footer>
  );
}

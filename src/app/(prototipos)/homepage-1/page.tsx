import type { Metadata } from "next";
import { Golos_Text } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { DrivecellLogo } from "@/components/brand/drivecell-logo";
import { TrackedContactLink } from "@/components/marketing/tracked-contact-link";
import { CONTACT_EMAIL, CONTACT_PHONE, mailtoUrl, SOCIAL_LINKS, whatsappUrl } from "@/lib/contact";
import { cn } from "@/lib/utils";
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
import { Abre } from "./abre";
import { Cabecalho } from "./cabecalho";
import { botao, botaoClaro, coluna, duasMargens, h2, leitura, ligacao, nome, texto } from "./estilos";
import { Passos } from "./passos";
import { Quadro } from "./quadro";

const letra = Golos_Text({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = { title: "Homepage 1, Essencial" };

/** +351913614963 → 913 614 963 */
const telefone = CONTACT_PHONE.replace(/^\+351/, "").replace(/(\d{3})(?=\d)/g, "$1\u00A0");

/** "39 € por mês" mais forte, e "Nós configuramos tudo" numa linha sua no telemóvel. */
const [, porMes, experiencia, configuracao] = hero.price.match(/^([^,]+)(,[^.]+\.) (.+)$/) ?? ["", hero.price, "", ""];

const planos: { label: string; price: string; per: string; badge?: string }[] = [pricing.monthly, pricing.yearly];

const seccao = cn(coluna, "scroll-mt-20 lg:scroll-mt-10");

export default function Homepage1() {
  const [organizacao, margem, retorno] = testimonial.supporting;

  return (
    <div className={cn(letra.className, "site flex min-h-screen flex-col bg-white text-ink [color-scheme:light]")}>
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-night focus:px-5 focus:py-3 focus:text-[16px] focus:text-white"
      >
        Saltar para o conteúdo
      </a>
      <Cabecalho />

      <main id="conteudo" tabIndex={-1} className="scroll-mt-24 outline-none">
        <section className={cn(coluna, "pt-6")}>
          <h1 className="m-0 max-w-[640px] text-[38px] leading-[1.12] font-medium tracking-[-0.02em] text-balance md:text-[56px] md:leading-[1.1]">
            {hero.title}
          </h1>
          <p className={cn(texto, leitura, "mt-4 md:mt-5")}>{hero.lead}</p>
          <div className="mt-6 flex flex-col gap-4 md:items-start lg:mt-7 lg:flex-row lg:items-center lg:gap-6">
            <BotaoDemo origin="hero" longo className={cn(botao, "min-h-14 px-4 text-[18px] md:px-7")} />
            <p className={cn(texto, "text-ink")}>
              <span className="font-medium">{porMes}</span>
              {experiencia} <span className="max-md:block">{configuracao}</span>
            </p>
          </div>
          <Quadro className="mt-10 md:mt-11" />
        </section>

        <section aria-labelledby="t-perguntas-dia" className={cn(seccao, "mt-20 md:mt-24")}>
          <h2 id="t-perguntas-dia" className={h2}>{questionsIntro.title}</h2>
          <dl className="m-0 mt-8 flex flex-col gap-8 md:mt-10">
            {questions.map(({ q, a }) => (
              <div key={q}>
                <dt className={nome}>{q}</dt>
                <dd className={cn(texto, leitura, "mt-1")}>{a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="t-passos" className={cn(seccao, "mt-20 md:mt-24")}>
          <h2 id="t-passos" className={h2}>{stepsIntro.title}</h2>
          <Passos passos={steps} className="mt-8 md:mt-10" />
        </section>

        <section id="funcionalidades" aria-labelledby="t-funcionalidades" className={cn(seccao, "mt-20 md:mt-28")}>
          <h2 id="t-funcionalidades" className={h2}>{featuresIntro.title}</h2>
          <p className={cn(texto, leitura, "mt-4")}>{featuresIntro.text}</p>
          <div className="mt-6 max-w-[600px] md:mt-8">
            {features.map((f) => (
              <Abre key={f.title} junto titulo={f.title} tituloClassName={nome}>
                {f.text}
              </Abre>
            ))}
          </div>
        </section>

        <section aria-labelledby="t-testemunho" className={cn(seccao, "mt-20 md:mt-28")}>
          <h2 id="t-testemunho" className={h2}>{testimonial.title}</h2>
          <figure className="m-0 mt-6 md:mt-8">
            <blockquote className="m-0">
              <p className="m-0 max-w-[760px] text-[32px] leading-[1.25] tracking-[-0.015em] text-balance text-ink md:text-[44px] md:leading-[1.2]">
                “{testimonial.quote}”
              </p>
            </blockquote>
            <figcaption className={cn(duasMargens, "mt-6 md:items-center")}>
              <Image src={testimonial.logo.src} alt={testimonial.client} width={testimonial.logo.width} height={testimonial.logo.height} className="h-9 w-auto" />
              <span className="block text-[16px] leading-[1.5] text-ink-muted max-md:mt-2">{testimonial.about}</span>
            </figcaption>
          </figure>
          <blockquote className="m-0 mt-8">
            <p className={cn(texto, leitura)}>“{retorno.text}”</p>
          </blockquote>
          <div className="mt-3 max-w-[600px]">
            {[organizacao, margem].map((c) => (
              <Abre key={c.topic} junto titulo={c.topic} tituloClassName="m-0 text-[18px] leading-[1.5] font-medium text-ink">
                “{c.text}”
              </Abre>
            ))}
          </div>
        </section>

        <section id="precos" aria-labelledby="t-precos" className={cn(seccao, "mt-20 md:mt-28")}>
          <h2 id="t-precos" className={h2}>{pricing.title}</h2>
          <div className={cn("mt-8 grid grid-cols-2 gap-x-4 md:gap-x-0", duasMargens)}>
            {planos.map((p) => (
              <div key={p.label}>
                <h3 className="m-0 text-[18px] leading-[1.6] font-medium">{p.label}</h3>
                <p className="m-0 text-[38px] leading-[1.2] font-medium tracking-[-0.02em] whitespace-nowrap md:text-[56px]">{p.price}</p>
                <p className={texto}>{p.per}</p>
                {p.badge && <p className={texto}>{p.badge}</p>}
              </div>
            ))}
          </div>
          <div className={cn(leitura, "mt-4 flex flex-col gap-4")}>
            <p className="m-0 text-[16px] leading-[1.6] text-ink-muted">{pricing.vat}</p>
            <p className={texto}>{pricing.text}</p>
            <p className={texto}>{pricing.setup}</p>
            <p className={texto}>{pricing.invoicing}</p>
          </div>
          <Link href="/precos" className={cn(ligacao, "mt-3 text-[18px]")}>{pricing.link}</Link>
        </section>

        <section id="perguntas" aria-labelledby="t-perguntas" className={cn(seccao, "mt-16 md:mt-20")}>
          <h2 id="t-perguntas" className={h2}>{faqIntro.title}</h2>
          <div className="mt-6 max-w-[600px]">
            {faqs.map((f, i) => (
              <Abre
                key={f.q}
                titulo={f.q}
                tituloClassName="m-0 text-[18px] leading-[1.5] font-medium text-ink"
                className={i ? "border-t border-line" : undefined}
              >
                {f.a}
              </Abre>
            ))}
          </div>
        </section>
      </main>

      <div className="mt-20 bg-night text-white md:mt-28">
        <section id="contacto" aria-labelledby="t-contacto" className={cn(coluna, "scroll-mt-16 pt-16 lg:scroll-mt-0 md:pt-20")}>
          <h2 id="t-contacto" className={cn(h2, "text-white")}>{contact.title}</h2>
          <p className={cn(texto, leitura, "mt-4 text-on-dark")}>{contact.text}</p>
          <div className="mt-8 flex flex-col items-start gap-x-8 gap-y-3 text-[18px] md:flex-row md:items-center">
            <TrackedContactLink
              channel="whatsapp"
              origin="bloco-contacto"
              href={whatsappUrl(contact.whatsappText)}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(botaoClaro, "min-h-14 px-7 max-md:w-full")}
            >
              WhatsApp {telefone}
            </TrackedContactLink>
            <TrackedContactLink
              channel="email"
              origin="bloco-contacto"
              href={mailtoUrl(contact.emailSubject)}
              className={ligacao}
            >
              {CONTACT_EMAIL}
            </TrackedContactLink>
          </div>
        </section>

        <footer className={cn(coluna, "pt-12 pb-8 text-[16px] leading-[1.6] text-on-dark md:pt-18 md:pb-12", duasMargens)}>
          <div>
            <div className="flex min-h-12 items-center">
              <DrivecellLogo variant="white" height={20} />
            </div>
            <p className="m-0">
              {company.map((linha) => (
                <span key={linha} className="block">{linha}</span>
              ))}
            </p>
          </div>
          <nav aria-label="Rodapé" className="max-md:mt-6">
            <ul className="m-0 grid list-none grid-cols-2 gap-x-4 p-0 md:flex md:flex-wrap md:gap-x-8">
              {[
                ["/modelos", "Modelos grátis"],
                ["/termos", "Termos"],
                ["/termos#privacidade", "Privacidade"],
                [mailtoUrl(), "Contacto"],
                [whatsappUrl(), "WhatsApp"],
                [SOCIAL_LINKS.instagram, "Instagram"],
                [SOCIAL_LINKS.facebook, "Facebook"],
              ].map(([href, rotulo]) => (
                <li key={rotulo}>
                  <Link
                    href={href}
                    {...(href.startsWith("https") && { target: "_blank", rel: "noopener noreferrer" })}
                    className="inline-flex min-h-12 items-center underline-offset-[5px] hover:underline"
                  >
                    {rotulo}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </footer>
      </div>
    </div>
  );
}

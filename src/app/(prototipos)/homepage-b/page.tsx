import type { Metadata } from "next";
import { Bitter } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { TrackedContactLink } from "@/components/marketing/tracked-contact-link";
import { whatsappUrl } from "@/lib/contact";
import { PRICE_LABEL, PRICING } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { BotaoDemo } from "../_comum/botao-demo";
import { Cabecalho } from "../_comum/cabecalho";
import { Fecho, telefone } from "../_comum/fecho";
import { historia } from "../_comum/historia";
import { contact, faqIntro, faqs, features, featuresIntro, pricing, steps, testimonial } from "../_conteudo-curto";
import { Passos } from "../homepage-1/passos";
import { Acompanha } from "./acompanha";
import { botao, botaoDourado, coluna, h1, h2, h3, ligacao, metades, pequeno, texto } from "./estilos";

const letra = Bitter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = { title: "Homepage B, a ficha que acompanha" };

const seccao = cn(coluna, "scroll-mt-20 lg:scroll-mt-8");

export default function HomepageB() {
  return (
    <div className={cn(letra.className, "site flex min-h-screen flex-col bg-white text-night [color-scheme:light]")}>
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-white focus:px-5 focus:py-3 focus:text-[16px] focus:text-night"
      >
        Saltar para o conteúdo
      </a>
      <Cabecalho escuro coluna={coluna} botao={botaoDourado} />

      <main id="conteudo" tabIndex={-1} className="scroll-mt-24 outline-none">
        <section className="bg-night text-white">
          <div className={cn(coluna, metades, "grid gap-10 pt-10 pb-12 md:pt-20 md:pb-24 lg:gap-y-8")}>
            <h1 className={cn(h1, "max-w-[15em] lg:col-span-2")}>Sabes sempre em que pé está cada carro</h1>
            <div className="max-lg:-mt-4">
              <p className="m-0 max-w-[33em] text-[18px] leading-[1.6] text-pretty text-on-dark">
                O DriveCell é um programa de gestão para oficinas. Junta marcações, ordens de reparação, clientes e pagamentos, no computador e no
                telemóvel.
              </p>
              <BotaoDemo
                origin="hero"
                longo
                className={cn(
                  botaoDourado,
                  "mt-8 min-h-14 px-7 text-center text-[18px] max-md:w-full max-md:px-3 max-[359px]:whitespace-normal md:mt-10",
                )}
              />
            </div>
            <dl className="m-0 text-[18px] leading-[1.5] lg:-mt-0.5">
              {[
                ["Preço", `${PRICE_LABEL.monthly} por mês`],
                ["Experiência", `${PRICING.trialDays} dias, sem cartão`],
                ["Instalação", "Nenhuma"],
                [
                  "Fala connosco",
                  <TrackedContactLink
                    key="telefone"
                    channel="whatsapp"
                    origin="bloco-contacto"
                    href={whatsappUrl(contact.whatsappText)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`WhatsApp ${telefone}`}
                    className="-my-3 inline-flex min-h-12 items-center underline decoration-1 underline-offset-[6px] hover:decoration-2"
                  >
                    {telefone}
                  </TrackedContactLink>,
                ],
              ].map(([k, v]) => (
                <div key={String(k)} className="flex items-baseline justify-between gap-4 border-t border-night-line py-3">
                  <dt className="text-on-dark-2">{k}</dt>
                  <dd className="m-0 text-right font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section aria-labelledby="t-historia" className={cn(seccao, "mt-16 md:mt-28")}>
          <h2 id="t-historia" className={h2}>
            {historia.titulo}
          </h2>
          <p className={cn(texto, "mt-4 mb-8 max-w-[36em] md:mb-12")}>
            {historia.intro} {historia.nota}
          </p>
          <Acompanha />
        </section>

        <section aria-labelledby="t-video" className={cn(seccao, "mt-20 md:mt-32")}>
          <h2 id="t-video" className={h2}>
            O programa, tal como é
          </h2>
          <p className={cn(texto, "mt-4 max-w-[36em]")}>Gravado no DriveCell, com outros carros da oficina de exemplo.</p>
          {/* O texto dos passos começa na 2.ª coluna da grelha. */}
          <Passos passos={steps} className="mt-8 md:mt-12 lg:[&_ol_button]:grid-cols-[calc((100%+40px)/4)_minmax(0,1fr)]" />
        </section>

        <section aria-labelledby="t-testemunho" className="mt-20 bg-night text-white md:mt-32">
          <figure className={cn(coluna, metades, "my-0 grid gap-10 py-16 md:py-24")}>
            <h2 id="t-testemunho" className="sr-only">
              {testimonial.title}
            </h2>
            <div className="flex flex-col justify-between gap-10">
              <blockquote className="m-0">
                <p className="m-0 text-[32px] leading-[1.15] font-semibold tracking-[-0.018em] text-balance md:text-[44px]">“{testimonial.quote}”</p>
              </blockquote>
              <figcaption className={cn(pequeno, "flex flex-col gap-4")}>
                <span className="inline-flex self-start bg-white px-4 py-3">
                  <Image
                    src={testimonial.logo.src}
                    alt={testimonial.client}
                    width={testimonial.logo.width}
                    height={testimonial.logo.height}
                    className="h-8 w-auto"
                  />
                </span>
                <span className="text-on-dark-2">{testimonial.about}</span>
              </figcaption>
            </div>
            <div className="flex flex-col gap-6">
              {testimonial.supporting.map((c) => (
                <blockquote key={c.topic} className="m-0 border-t border-night-line pt-6">
                  <p className="m-0 text-[18px] leading-[1.6] text-on-dark">“{c.text}”</p>
                </blockquote>
              ))}
            </div>
          </figure>
        </section>

        <section id="funcionalidades" aria-labelledby="t-funcionalidades" className={cn(seccao, "mt-20 md:mt-32")}>
          <h2 id="t-funcionalidades" className={h2}>
            {featuresIntro.title}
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

        <section id="precos" aria-labelledby="t-precos" className="mt-20 scroll-mt-16 bg-accent-soft text-night md:mt-32 lg:scroll-mt-0">
          <div className={cn(coluna, "py-16 md:py-24")}>
            <h2 id="t-precos" className={h2}>
              {pricing.title}
            </h2>
            <div className={cn(metades, "mt-8 grid gap-10 md:mt-12")}>
              {/* self-start: o quadro acaba nos preços, sem esticar até à altura do texto. */}
              <div className="grid grid-cols-2 self-start border-y border-night/40">
                {[{ ...pricing.monthly, badge: null }, pricing.yearly].map((p, i) => (
                  <div key={p.label} className={cn("py-6 text-[18px] leading-[1.6] md:py-8", i > 0 && "border-l border-night/40 pl-[19px]")}>
                    <h3 className="m-0 text-[18px] leading-[1.6] font-normal">{p.label}</h3>
                    <p className="m-0 mt-1 text-[40px] leading-[1.08] font-semibold tracking-[-0.022em] whitespace-nowrap md:text-[64px] md:leading-[1.04]">
                      {p.price}
                    </p>
                    <p className="m-0 mt-2">
                      {p.per}
                      {p.badge && <span className="block font-semibold">{p.badge}</span>}
                    </p>
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-4 text-[18px] leading-[1.6]">
                <p className="m-0">
                  {pricing.text} {pricing.vat}.
                </p>
                <p className="m-0">{pricing.setup}</p>
                <p className="m-0">{pricing.invoicing}</p>
                <Link href="/precos" className={cn(ligacao, "self-start")}>
                  {pricing.link}
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="perguntas" aria-labelledby="t-perguntas" className={cn(seccao, metades, "mt-20 grid gap-y-8 md:mt-32 lg:grid-rows-[auto_1fr]")}>
          <h2 id="t-perguntas" className={h2}>
            {faqIntro.title}
          </h2>
          <div className="border-t border-night/20 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-2">
            {faqs.map((f) => (
              <details key={f.q} className="group border-b border-night/20">
                <summary className="flex min-h-18 cursor-pointer list-none items-center justify-between gap-4 py-4 [&::-webkit-details-marker]:hidden">
                  <h3 className={h3}>{f.q}</h3>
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
                <p className={cn(texto, "pb-6")}>{f.a}</p>
              </details>
            ))}
          </div>
          <BotaoDemo
            origin="hero"
            longo
            className={cn(
              botao,
              "min-h-14 self-start justify-self-start px-7 text-center text-[18px] max-md:w-full max-md:px-3 max-[359px]:whitespace-normal",
            )}
          />
        </section>
      </main>

      <Fecho coluna={coluna} metades={metades} h2={h2} botao={botaoDourado} className="mt-20 md:mt-32" />
    </div>
  );
}

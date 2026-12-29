import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Next } from "next/font/google";
import Image from "next/image";
import { Fragment } from "react";
import { DrivecellLogo } from "@/components/brand/drivecell-logo";
import { TrackedContactLink } from "@/components/marketing/tracked-contact-link";
import { CONTACT_EMAIL, mailtoUrl, SOCIAL_LINKS, whatsappUrl } from "@/lib/contact";
import { BotaoDemo } from "../_comum/botao-demo";
import * as c from "../_conteudo-curto";
import { Cabecalho } from "./cabecalho";
import { botao, botaoClaro, contentor, grelha, largo, ligacao, linha, t } from "./estilo";
import { Passos } from "./passos";
import { Quadro } from "./quadro";

/** Desenhada para quem vê mal: distingue 0 de O, 8 de B e 1 de I, o que conta numa matrícula. */
const letra = Atkinson_Hyperlegible_Next({ subsets: ["latin"], variable: "--letra", display: "swap" });

export const metadata: Metadata = { title: "Protótipo 2: Produto" };

const rodape = [
  { href: "/modelos", nome: "Modelos grátis" },
  { href: "/termos", nome: "Termos" },
  { href: "/termos#privacidade", nome: "Privacidade" },
  { href: mailtoUrl(), nome: "Contacto" },
  { href: whatsappUrl(), nome: "WhatsApp", fora: true },
  { href: SOCIAL_LINKS.instagram, nome: "Instagram", fora: true },
  { href: SOCIAL_LINKS.facebook, nome: "Facebook", fora: true },
];
const novaJanela = { target: "_blank", rel: "noopener noreferrer" };

const precos = [
  { ...c.pricing.monthly, oferta: "" },
  { ...c.pricing.yearly, oferta: c.pricing.yearly.badge },
];

/** Linha que abre e fecha: usada nas perguntas. */
const abre = "min-h-12 cursor-pointer list-none items-center [&::-webkit-details-marker]:hidden";

/** Cada frase fica inteira na sua linha quando não cabem todas numa só. */
function Frases({ texto }: { texto: string }) {
  return texto.split(/(?<=\.) /).map((f) => (
    <Fragment key={f}>
      <span className="inline-block">{f}</span>{" "}
    </Fragment>
  ));
}

function Mais() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M3 10h14" />
      <path d="M10 3v14" className="group-open:hidden" />
    </svg>
  );
}

export default function Homepage2() {
  return (
    <div
      id="topo"
      className={`${letra.variable} site bg-white text-ink [color-scheme:light] [font-family:var(--letra),system-ui,sans-serif]`}
    >
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-night focus:px-4 focus:py-3 focus:text-white"
      >
        Saltar para o conteúdo
      </a>
      <Cabecalho>
        <BotaoDemo origin="hero" className={`${botao} px-2.5 min-[380px]:px-3 md:px-5`} />
      </Cabecalho>

      <main id="conteudo" tabIndex={-1} className="outline-none">
        {/* Telemóvel: título, quadro, frase e botão. Computador: palavras primeiro, quadro à largura toda. */}
        <section className={`${contentor} flex flex-col pt-4 md:pt-9`}>
          <h1 className={t.titulo}>{c.hero.title}</h1>
          <div className="contents md:block">
            <p className={`order-2 mt-3.5 max-w-[38rem] ${t.entrada}`}>{c.hero.lead}</p>
            <div className="order-3 mt-3.5 flex flex-col gap-x-6 gap-y-2 md:mt-6 md:flex-row md:items-center">
              <BotaoDemo origin="hero" longo className={`${botao} px-6 text-[18px] max-md:min-h-[52px]`} />
              <p className="text-[16px] leading-[1.5] text-ink">
                <Frases texto={c.hero.price} />
              </p>
            </div>
          </div>
          <Quadro className="order-1 mt-3.5 md:mt-9" />
        </section>

        <section aria-labelledby="t-perguntas" className={`${contentor} pt-18 md:pt-28`}>
          <h2 id="t-perguntas" className={t.seccao}>
            {c.questionsIntro.title}
          </h2>
          <dl className="mt-6 space-y-6 md:mt-10">
            {c.questions.map((p) => (
              <div key={p.q} className={grelha}>
                <dt className={t.termo}>{p.q}</dt>
                <dd className={`${largo} ${t.texto}`}>{p.a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="t-passos" className={`${contentor} pt-20 md:pt-32`}>
          <h2 id="t-passos" className={t.seccao}>
            {c.stepsIntro.title}
          </h2>
          <div className="mt-6 md:mt-8">
            <Passos passos={c.steps} />
          </div>
        </section>

        <section
          id="funcionalidades"
          aria-labelledby="t-funcionalidades"
          className={`${contentor} scroll-mt-4 pt-20 md:-scroll-mt-14 md:pt-28`}
        >
          <h2 id="t-funcionalidades" className={t.seccao}>
            {c.featuresIntro.title}
          </h2>
          <p className={`mt-3 ${linha} ${t.texto}`}>
            <Frases texto={c.featuresIntro.text} />
          </p>
          <dl className="mt-8 space-y-5 md:mt-10 md:space-y-4">
            {c.features.map((f) => (
              <div key={f.title} className={grelha}>
                <dt className={t.termo}>{f.title}</dt>
                <dd className={`${largo} ${t.texto}`}>{f.text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="t-testemunho" className={`${contentor} pt-24 md:pt-36`}>
          <h2 id="t-testemunho" className={t.seccao}>
            {c.testimonial.title}
          </h2>
          {/* Telemóvel: frase, logótipo, outras frases. Computador: logótipo na 1.ª coluna, frases nas outras duas. */}
          <div className={`mt-6 md:mt-10 ${grelha}`}>
            <blockquote className={`md:col-span-2 md:col-start-2 ${t.citacao}`}>“{c.testimonial.quote}”</blockquote>
            <div className="mt-6 md:col-start-1 md:row-span-2 md:row-start-1 md:mt-2">
              <Image
                src={c.testimonial.logo.src}
                width={c.testimonial.logo.width}
                height={c.testimonial.logo.height}
                alt={c.testimonial.client}
                className="h-auto w-[160px]"
              />
              <p className={`mt-3 max-w-[16rem] ${t.nota}`}>{c.testimonial.about}</p>
            </div>
            <div className="mt-8 max-w-[32rem] space-y-4 md:col-span-2 md:col-start-2 md:mt-6">
              {c.testimonial.supporting.map((s) => (
                <blockquote key={s.topic} className={t.texto}>
                  “{s.text}”
                </blockquote>
              ))}
            </div>
          </div>
        </section>

        <section id="precos" aria-labelledby="t-precos" className={`${contentor} scroll-mt-4 pt-24 md:-scroll-mt-20 md:pt-36`}>
          <h2 id="t-precos" className={t.seccao}>
            {c.pricing.title}
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-x-4 md:mt-10 md:grid-cols-3 md:gap-x-10">
            {precos.map((p) => (
              <div key={p.label}>
                <h3 className={t.termo}>{p.label}</h3>
                <p className={t.titulo}>{p.price}</p>
                <p className={t.texto}>
                  {p.per}
                  {p.oferta && (
                    <>
                      , <span className="whitespace-nowrap">{p.oferta}</span>
                    </>
                  )}
                </p>
              </div>
            ))}
          </div>
          <p className={`mt-2 ${t.nota}`}>{c.pricing.vat}</p>
          <div className={`mt-8 space-y-4 ${linha} ${t.texto}`}>
            <p>{c.pricing.text}</p>
            <p>{c.pricing.setup}</p>
            <p className="text-ink">{c.pricing.invoicing}</p>
          </div>
          <div className="mt-2">
            <a href="/precos" className={`text-[18px] text-ink ${ligacao}`}>
              {c.pricing.link}
            </a>
          </div>
        </section>

        <section id="perguntas" aria-labelledby="t-faq" className={`${contentor} scroll-mt-4 pt-18 md:-scroll-mt-10 md:pt-24`}>
          <h2 id="t-faq" className={t.seccao}>
            {c.faqIntro.title}
          </h2>
          {/* Largura das duas primeiras colunas da grelha, para o sinal não ficar longe da pergunta. */}
          <div className="mt-4 divide-y divide-line md:mt-6 md:max-w-[calc((200%-2.5rem)/3)]">
            {c.faqs.map((f) => (
              <details key={f.q} className="group">
                <summary className={`flex min-h-16 justify-between gap-4 ${abre} ${t.termo}`}>
                  {f.q}
                  <Mais />
                </summary>
                <p className={`pb-6 ${linha} ${t.texto}`}>{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <div className="mt-24 bg-night text-white md:mt-36">
        <section id="contacto" aria-labelledby="t-contacto" className={`${contentor} scroll-mt-8 pt-16 md:scroll-mt-0 md:pt-24`}>
          <h2 id="t-contacto" className={`${t.seccao} text-white!`}>
            {c.contact.title}
          </h2>
          <p className={`mt-3 ${linha} ${t.texto} text-on-dark-2!`}>{c.contact.text}</p>
          <div className="mt-8 flex flex-col gap-x-8 gap-y-3 text-[18px] md:flex-row md:items-center">
            <TrackedContactLink
              channel="whatsapp"
              origin="bloco-contacto"
              href={whatsappUrl(c.contact.whatsappText)}
              {...novaJanela}
              className={`${botaoClaro} px-6`}
            >
              WhatsApp 913 614 963
            </TrackedContactLink>
            <TrackedContactLink
              channel="email"
              origin="bloco-contacto"
              href={mailtoUrl(c.contact.emailSubject)}
              className={`self-start ${ligacao}`}
            >
              {CONTACT_EMAIL}
            </TrackedContactLink>
          </div>
        </section>

        <footer className={`${contentor} pb-10 pt-20 text-[16px] text-on-dark-2 md:pt-28`}>
          <DrivecellLogo variant="white" height={20} />
          <nav aria-label="Rodapé" className="mt-4 md:mt-5">
            <ul className="m-0 grid list-none grid-cols-2 gap-x-8 p-0 md:flex md:flex-wrap">
              {rodape.map((l) => (
                <li key={l.nome}>
                  <a
                    href={l.href}
                    {...(l.fora ? novaJanela : {})}
                    className="inline-flex min-h-12 items-center hover:text-white hover:underline hover:underline-offset-4"
                  >
                    {l.nome}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <p className="mt-4 flex flex-col gap-x-8 leading-[1.6] md:mt-2 md:flex-row">
            {c.company.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </p>
        </footer>
      </div>
    </div>
  );
}

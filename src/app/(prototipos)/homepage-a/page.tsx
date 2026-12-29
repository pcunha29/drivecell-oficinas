import type { Metadata } from "next";
import { Radio_Canada } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { BotaoDemo } from "../_comum/botao-demo";
import { Cabecalho } from "../_comum/cabecalho";
import { Fecho } from "../_comum/fecho";
import { historia, momentos } from "../_comum/historia";
import { faqIntro, faqs, features, featuresIntro, pricing, testimonial } from "../_conteudo-curto";
import { PRICE_LABEL, PRICING } from "@/lib/pricing";
import { botao, botaoDourado, coluna, h1, h2, h3, ligacao, linha, pequeno, texto } from "./estilos";
import { Ficha } from "./ficha";
import { pedacos } from "./momentos";

const letra = Radio_Canada({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = { title: "Homepage A, a matrícula" };

const seccao = cn(coluna, "scroll-mt-20 lg:scroll-mt-8");

export default function HomepageA() {
  return (
    <div className={cn(letra.className, "site flex min-h-screen flex-col bg-white text-night [color-scheme:light]")}>
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-night focus:px-5 focus:py-3 focus:text-[16px] focus:text-white"
      >
        Saltar para o conteúdo
      </a>
      <Cabecalho coluna={coluna} botao={botao} />

      <main id="conteudo" tabIndex={-1} className="scroll-mt-24 outline-none">
        <section className={cn(coluna, "grid gap-12 pt-8 md:pt-14 lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-20")}>
          <div className="min-w-0">
            <h1 className={h1}>O programa que segue cada carro da oficina, da marcação ao pagamento</h1>
            <p className={cn(texto, "mt-5 max-w-[33em] md:mt-7")}>
              Marcações, ordens de reparação, clientes e contas do mês no mesmo sítio. Abres no computador ou no telemóvel, sem instalar nada.
            </p>
            <div className="mt-7 flex flex-col gap-4 md:mt-9 md:flex-row md:items-center md:gap-7">
              <BotaoDemo origin="hero" longo className={cn(botao, "min-h-14 px-6 text-center text-[18px] max-md:px-3 max-[359px]:whitespace-normal")} />
              <p className="m-0 text-[18px] leading-[1.45]">
                <span className="font-semibold">{PRICE_LABEL.monthly} por mês</span>
                <span className="block text-ink-2">{PRICING.trialDays} dias grátis, sem cartão</span>
              </p>
            </div>
          </div>
          <Ficha className="min-w-0" />
        </section>

        <section aria-labelledby="t-historia" className={cn(seccao, "mt-24 md:mt-36")}>
          <h2 id="t-historia" className={h2}>{historia.titulo}</h2>
          <p className={cn(texto, "mt-4 max-w-[36em]")}>{historia.intro} {historia.nota}</p>
          <ol className="m-0 mt-10 list-none p-0 md:mt-14">
            {momentos.map((m) => {
              const Pedaco = pedacos[m.id];
              return (
                <li key={m.id} className={cn("grid gap-7 border-t py-10 md:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,660px)] lg:gap-20", linha)}>
                  <div>
                    <h3 className={h3}>{m.titulo}</h3>
                    <p className={cn(texto, "mt-3 max-w-[30em]")}>{m.texto}</p>
                  </div>
                  <Pedaco />
                </li>
              );
            })}
          </ol>
        </section>

        <section aria-labelledby="t-testemunho" className="bg-night text-white">
          <figure className={cn(coluna, "my-0 py-16 md:py-24")}>
            <h2 id="t-testemunho" className="sr-only">{testimonial.title}</h2>
            <blockquote className="m-0">
              <p className="m-0 max-w-[18em] text-[40px] leading-[1.08] font-semibold tracking-[-0.02em] text-balance md:text-[60px]">
                “{testimonial.quote}”
              </p>
              <div className="mt-10 grid gap-6 md:mt-14 md:grid-cols-3 md:gap-10">
                {testimonial.supporting.map((c) => (
                  <p key={c.topic} className="m-0 text-[18px] leading-[1.55] text-on-dark-2">“{c.text}”</p>
                ))}
              </div>
            </blockquote>
            <figcaption className={cn(pequeno, "mt-10 flex flex-col gap-4 md:mt-14 md:flex-row md:items-center md:gap-6")}>
              <span className="inline-flex self-start bg-white px-4 py-3">
                <Image src={testimonial.logo.src} alt={testimonial.client} width={testimonial.logo.width} height={testimonial.logo.height} className="h-8 w-auto" />
              </span>
              <span className="text-on-dark-2">{testimonial.about}</span>
            </figcaption>
          </figure>
        </section>

        <section id="funcionalidades" aria-labelledby="t-funcionalidades" className={cn(seccao, "mt-20 md:mt-28")}>
          <h2 id="t-funcionalidades" className={h2}>{featuresIntro.title}</h2>
          <dl className={cn("m-0 mt-8 grid border-t md:mt-12 lg:grid-cols-2 lg:gap-x-20", linha)}>
            {features.map((f) => (
              <div key={f.title} className={cn("grid gap-x-6 gap-y-1 border-b py-4 md:grid-cols-[210px_1fr] md:py-5", linha)}>
                <dt className="text-[18px] leading-[1.55] font-semibold">{f.title}</dt>
                <dd className={texto}>{f.text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="precos" aria-labelledby="t-precos" className={cn(seccao, "mt-20 md:mt-28")}>
          <h2 id="t-precos" className={h2}>{pricing.title}</h2>
          <div className="mt-8 grid gap-10 md:mt-12 lg:grid-cols-2 lg:gap-20">
            <div className={cn("grid grid-cols-2 border-y", linha)}>
              {[pricing.monthly, { ...pricing.yearly, extra: pricing.yearly.badge }].map((p, i) => (
                <div key={p.label} className={cn("py-6 md:py-8", i && cn("border-l pl-5 md:pl-8", linha))}>
                  <h3 className="m-0 text-[18px] leading-[1.55] font-normal text-ink-2">{p.label}</h3>
                  <p className="m-0 mt-1 text-[40px] leading-[1.05] font-semibold tracking-[-0.02em] whitespace-nowrap md:text-[60px]">{p.price}</p>
                  <p className={cn(texto, "mt-2")}>{p.per}{"extra" in p && <span className="block font-semibold text-night">{p.extra}</span>}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-4">
              <p className={texto}>{pricing.text} {pricing.vat}.</p>
              <p className={texto}>{pricing.setup}</p>
              <p className={texto}>{pricing.invoicing}</p>
              <Link href="/precos" className={cn(ligacao, "self-start text-[18px]")}>{pricing.link}</Link>
            </div>
          </div>
        </section>

        <section id="perguntas" aria-labelledby="t-perguntas" className={cn(seccao, "mt-20 grid gap-8 md:mt-28 lg:grid-cols-2 lg:gap-20")}>
          <h2 id="t-perguntas" className={h2}>{faqIntro.title}</h2>
          <div className={cn("border-t", linha)}>
            {faqs.map((f) => (
              <details key={f.q} className={cn("group border-b", linha)}>
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-3 [&::-webkit-details-marker]:hidden">
                  <h3 className="m-0 text-[18px] leading-[1.45] font-semibold">{f.q}</h3>
                  <svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="shrink-0">
                    <path d="M2 10h16" />
                    <path d="M10 2v16" className="group-open:hidden" />
                  </svg>
                </summary>
                <p className={cn(texto, "pb-6")}>{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <Fecho coluna={coluna} metades="lg:grid-cols-2 lg:gap-x-20" h2={h2} botao={botaoDourado} className="mt-24 md:mt-36" />
    </div>
  );
}

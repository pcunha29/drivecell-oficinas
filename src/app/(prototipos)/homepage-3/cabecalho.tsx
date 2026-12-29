"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { DrivecellLogo } from "@/components/brand/drivecell-logo";
import { tagContactLink, trackDemoCta } from "@/lib/analytics/events";
import { whatsappUrl } from "@/lib/contact";
import { contact } from "../_conteudo-curto";
import { botaoEscuro, contentor, grelha } from "./estilo";

const LIGACOES = [
  { href: "#funcionalidades", label: "Funcionalidades" },
  { href: "#precos", label: "Preços" },
  { href: "#perguntas", label: "Perguntas" },
  { href: "/entrar", label: "Entrar" },
] as const;

/**
 * O BotaoDemo comum, com o rótulo encurtado no telemóvel: "Pedir demonstração" inteiro
 * não cabe ao lado do logótipo num ecrã de 360 px. Os leitores de ecrã leem-no completo.
 */
function BotaoCabecalho() {
  return (
    <a
      href="#contacto"
      className={`${botaoEscuro} min-h-12 px-3 text-[16px] sm:px-5`}
      onClick={(e) => {
        trackDemoCta("hero");
        if (!window.matchMedia("(max-width: 767px)").matches) return;
        const link = e.currentTarget;
        link.dataset.baseHref = whatsappUrl(contact.whatsappText);
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        tagContactLink(link);
      }}
    >
      <span className="max-sm:sr-only">Pedir&nbsp;</span>
      <span className="inline-block max-sm:first-letter:uppercase">demonstração</span>
    </a>
  );
}

export function Cabecalho() {
  const [aberto, setAberto] = useState(false);
  const idMenu = useId();
  const raizRef = useRef<HTMLElement>(null);
  const botaoRef = useRef<HTMLButtonElement>(null);

  // Fecha com Escape, toque fora ou ao sair com a tecla Tab.
  useEffect(() => {
    if (!aberto) return;
    const fora = (e: Event) => {
      if (!raizRef.current?.contains(e.target as Node)) setAberto(false);
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setAberto(false);
      botaoRef.current?.focus();
    };
    document.addEventListener("pointerdown", fora);
    document.addEventListener("focusin", fora);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("focusin", fora);
      document.removeEventListener("keydown", tecla);
    };
  }, [aberto]);

  return (
    <header ref={raizRef} className="sticky top-0 z-40 border-b border-line bg-white text-[16px] lg:static lg:border-0">
      <div className={`${contentor} ${grelha} flex h-16 items-center justify-between lg:h-24`}>
        <Link href="/homepage-3" aria-label="DriveCell, início" className="flex min-h-12 items-center">
          <DrivecellLogo height={24} priority heightClassName="h-[18px] lg:h-[24px]" />
        </Link>
        <div className="flex items-center gap-2 lg:col-span-2 lg:justify-between">
          <nav aria-label="Principal" className="hidden lg:block">
            <ul className="m-0 flex list-none gap-8 p-0">
              {LIGACOES.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="flex min-h-12 items-center text-ink underline-offset-[5px] hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <BotaoCabecalho />
          <button
            ref={botaoRef}
            type="button"
            aria-expanded={aberto}
            aria-controls={idMenu}
            aria-label={aberto ? "Fechar menu" : "Abrir menu"}
            onClick={() => setAberto((v) => !v)}
            className="-mr-3 inline-flex size-12 cursor-pointer items-center justify-center text-ink lg:hidden"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              {aberto ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M2 7h20M2 12h20M2 17h20" />}
            </svg>
          </button>
        </div>
      </div>

      <nav id={idMenu} hidden={!aberto} aria-label="Menu" className="absolute inset-x-0 top-full border-b border-line bg-white lg:hidden">
        <ul className={`${contentor} m-0 list-none p-0 py-4`}>
          {LIGACOES.map((l) => (
            <li key={l.href}>
              <Link href={l.href} onClick={() => setAberto(false)} className="flex min-h-14 items-center text-[18px] text-ink">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

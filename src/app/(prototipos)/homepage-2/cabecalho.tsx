"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { DrivecellIcon, DrivecellLogo } from "@/components/brand/drivecell-logo";
import { contentor } from "./estilo";

const LIGACOES = [
  { href: "#funcionalidades", nome: "Funcionalidades" },
  { href: "#precos", nome: "Preços" },
  { href: "#perguntas", nome: "Perguntas" },
  { href: "/entrar", nome: "Entrar" },
];

/** Logótipo, quatro ligações e o botão. No telemóvel fica fixo e as ligações passam para o menu. */
export function Cabecalho({ children }: { children: ReactNode }) {
  const [aberto, setAberto] = useState(false);
  const raizRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => {
      if (!raizRef.current?.contains(e.target as Node)) setAberto(false);
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setAberto(false);
      menuRef.current?.focus();
    };
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("keydown", tecla);
    };
  }, [aberto]);

  return (
    <header ref={raizRef} className="z-40 bg-white text-[16px] text-ink max-md:sticky max-md:top-0 max-md:border-b max-md:border-line">
      <div className={`${contentor} flex h-[60px] items-center justify-between md:h-20`}>
        <a href="#topo" aria-label="DriveCell, início" className="flex min-h-12 shrink-0 items-center">
          {/* Abaixo de 360 px (telemóveis com o ecrã ampliado) só cabe o símbolo. */}
          <DrivecellIcon size={22} className="min-[360px]:hidden" />
          <DrivecellLogo
            height={24}
            priority
            heightClassName="h-[14px] min-[380px]:h-[17px] md:h-6"
            className="max-[359px]:hidden"
          />
        </a>

        <div className="flex items-center md:gap-5 lg:gap-8">
          <nav aria-label="Principal" className="hidden items-center gap-5 md:flex lg:gap-8">
            {LIGACOES.map((l) => (
              <a key={l.href} href={l.href} className="inline-flex min-h-12 items-center hover:underline hover:underline-offset-4">
                {l.nome}
              </a>
            ))}
          </nav>
          {children}
          <button
            ref={menuRef}
            type="button"
            aria-expanded={aberto}
            aria-controls="menu-telemovel"
            aria-label={aberto ? "Fechar menu" : "Abrir menu"}
            onClick={() => setAberto(!aberto)}
            className="-mr-3 inline-flex size-12 cursor-pointer items-center justify-center md:hidden"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              {aberto ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
            </svg>
          </button>
        </div>
      </div>

      <nav
        id="menu-telemovel"
        hidden={!aberto}
        aria-label="Menu"
        className="absolute inset-x-0 top-full border-b border-line bg-white md:hidden"
      >
        <ul className="m-0 list-none px-5 pb-4 pt-2">
          {LIGACOES.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={() => setAberto(false)} className="flex min-h-14 items-center text-[18px]">
                {l.nome}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

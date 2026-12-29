"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { DrivecellLogo } from "@/components/brand/drivecell-logo";
import { cn } from "@/lib/utils";
import { BotaoDemo } from "./botao-demo";

const LIGACOES = [
  { href: "#funcionalidades", nome: "Funcionalidades" },
  { href: "#precos", nome: "Preços" },
  { href: "#perguntas", nome: "Perguntas" },
  { href: "/entrar", nome: "Entrar" },
];

/** Logótipo, quatro links e o botão. No telemóvel fica preso em cima e os links vão para o menu. */
export function Cabecalho({ escuro, coluna, botao }: { escuro?: boolean; coluna: string; botao: string }) {
  const [aberto, setAberto] = useState(false);
  const raiz = useRef<HTMLElement>(null);
  const menu = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!aberto) return;
    const toque = (e: PointerEvent) => {
      if (!raiz.current?.contains(e.target as Node)) setAberto(false);
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setAberto(false);
      menu.current?.focus();
    };
    document.addEventListener("pointerdown", toque);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("pointerdown", toque);
      document.removeEventListener("keydown", tecla);
    };
  }, [aberto]);

  return (
    <header ref={raiz} className={cn("z-40 max-lg:sticky max-lg:top-0", escuro ? "bg-night text-white" : "bg-white text-ink")}>
      <div className={cn(coluna, "flex h-16 items-center justify-between gap-3 lg:h-20")}>
        <Link href="#conteudo" aria-label="DriveCell Oficinas, início" className="inline-flex min-h-12 shrink-0 items-center">
          <DrivecellLogo variant={escuro ? "white" : "color"} height={24} priority heightClassName="h-[16px] md:h-[22px]" />
        </Link>
        <div className="flex items-center gap-1 text-[16px] lg:gap-8">
          <nav aria-label="Principal" className="flex items-center gap-8 max-lg:hidden">
            {LIGACOES.map((l) => (
              <Link key={l.href} href={l.href} className="inline-flex min-h-12 items-center decoration-1 underline-offset-[6px] hover:underline">
                {l.nome}
              </Link>
            ))}
          </nav>
          <BotaoDemo origin="hero" className={cn(botao, "min-h-11 px-3.5 text-[15px] max-[389px]:px-2.5 max-[359px]:hidden lg:min-h-12 lg:px-5 lg:text-[16px]")} />
          <button
            ref={menu}
            type="button"
            aria-expanded={aberto}
            aria-controls="menu-telemovel"
            aria-label={aberto ? "Fechar menu" : "Abrir menu"}
            onClick={() => setAberto(!aberto)}
            className="-mr-3 inline-flex size-12 cursor-pointer items-center justify-center border-0 bg-transparent text-current lg:hidden"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden="true">
              {aberto ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M3 8h18M3 16h18" />}
            </svg>
          </button>
        </div>
      </div>
      <nav
        id="menu-telemovel"
        aria-label="Menu"
        hidden={!aberto}
        className={cn("absolute inset-x-0 top-full border-t pb-4 lg:hidden", escuro ? "border-night-line bg-night" : "border-night/20 bg-white")}
      >
        <ul className={cn(coluna, "m-0 list-none")}>
          {LIGACOES.map((l) => (
            <li key={l.href}>
              <Link href={l.href} onClick={() => setAberto(false)} className="flex min-h-14 items-center text-[20px]">
                {l.nome}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

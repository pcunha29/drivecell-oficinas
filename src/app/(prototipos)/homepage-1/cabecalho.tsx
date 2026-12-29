"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { DrivecellIcon, DrivecellLogo } from "@/components/brand/drivecell-logo";
import { cn } from "@/lib/utils";
import { BotaoDemo } from "../_comum/botao-demo";
import { botao, coluna } from "./estilos";

const LIGACOES = [
  { href: "#funcionalidades", nome: "Funcionalidades" },
  { href: "#precos", nome: "Preços" },
  { href: "#perguntas", nome: "Perguntas" },
  { href: "/entrar", nome: "Entrar" },
];

/** Logótipo, quatro links e o botão. No telemóvel fica preso em cima e os links vão para o menu. */
export function Cabecalho() {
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
    <header ref={raiz} className="bg-white max-lg:sticky max-lg:top-0 max-lg:z-40">
      <div className={cn(coluna, "flex h-16 items-center justify-between gap-3 lg:h-22")}>
        <Link href="#conteudo" aria-label="DriveCell Oficinas, início" className="inline-flex min-h-12 shrink-0 items-center">
          <DrivecellLogo height={24} priority heightClassName="h-[17px] md:h-[24px]" className="max-[379px]:hidden" />
          <DrivecellIcon size={26} className="min-[380px]:hidden" />
        </Link>

        <div className="flex items-center gap-1 text-[16px] text-ink md:gap-4 lg:gap-8">
          <nav aria-label="Principal" className="flex items-center gap-8 max-lg:hidden">
            {LIGACOES.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="inline-flex min-h-12 items-center underline-offset-[5px] hover:underline"
              >
                {l.nome}
              </Link>
            ))}
          </nav>
          <BotaoDemo origin="hero" className={cn(botao, "min-h-12 px-3 text-[16px] md:px-5")} />
          <button
            ref={menu}
            type="button"
            aria-expanded={aberto}
            aria-controls="menu-telemovel"
            aria-label={aberto ? "Fechar menu" : "Abrir menu"}
            onClick={() => setAberto(!aberto)}
            className="-mr-3 inline-flex size-12 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-ink lg:hidden"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d={aberto ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"} />
            </svg>
          </button>
        </div>
      </div>

      <nav
        id="menu-telemovel"
        hidden={!aberto}
        aria-label="Menu"
        className="absolute inset-x-0 top-full border-b border-line bg-white lg:hidden"
      >
        <ul className="m-0 list-none px-5 pt-2 pb-6 md:px-8">
          {LIGACOES.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                onClick={() => setAberto(false)}
                className="flex min-h-14 items-center text-[20px] font-medium text-ink"
              >
                {l.nome}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

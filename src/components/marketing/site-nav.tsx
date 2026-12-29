"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { coluna } from "./styles";

const LINKS = [
  { id: "funcionalidades", href: "/#funcionalidades", label: "Funcionalidades" },
  { id: "precos", href: "/precos", label: "Preços" },
  { id: "perguntas", href: "/#perguntas", label: "Perguntas" },
  { id: "entrar", href: "/entrar", label: "Entrar" },
] as const;

/** Links do cabeçalho no computador (a partir de 1024 px). A página onde se está fica sublinhada. */
export function SiteNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Principal" className="flex items-center gap-8 max-lg:hidden">
      {LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={pathname === link.href ? "page" : undefined}
          data-clique={`menu:${link.id}`}
          className="inline-flex min-h-12 items-center decoration-1 underline-offset-[6px] hover:underline aria-[current=page]:underline"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

/** Menu do telemóvel (abaixo de 1024 px): abre por baixo do cabeçalho. Fecha com Escape, toque fora ou ao escolher. */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="menu-telemovel"
        aria-label={open ? "Fechar menu" : "Abrir menu"}
        data-clique={open ? "" : "menu-telemovel:abrir"}
        onClick={() => setOpen((v) => !v)}
        className="-mr-3 inline-flex size-12 cursor-pointer items-center justify-center border-0 bg-transparent text-current"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden="true">
          {open ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M3 8h18M3 16h18" />}
        </svg>
      </button>
      <nav
        id="menu-telemovel"
        aria-label="Menu"
        hidden={!open}
        className="absolute inset-x-0 top-full border-y border-night-line bg-night pb-4"
      >
        <ul className={cn(coluna, "m-0 list-none")}>
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                data-clique={`menu-telemovel:${link.id}`}
                onClick={() => setOpen(false)}
                className="flex min-h-14 items-center text-[21px] decoration-1 underline-offset-[6px] aria-[current=page]:underline"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

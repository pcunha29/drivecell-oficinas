import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/marketing/page-hero";
import { SiteShell } from "@/components/marketing/site-shell";
import { botaoDourado, botaoGrande } from "@/components/marketing/styles";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Página não encontrada" };

const LINKS = [
  { href: "/precos", label: "Preços" },
  { href: "/modelos", label: "Modelos grátis" },
  { href: "/entrar", label: "Entrar na oficina" },
];

/** Endereços que não existem (e registos que o admin não encontra). */
export default function NotFound() {
  return (
    <SiteShell>
      <PageHero
        title="Esta página não existe"
        lead="O endereço pode ter mudado ou estar mal escrito."
        action={
          <Link href="/" className={cn(botaoDourado, botaoGrande)}>
            Ir para o início
          </Link>
        }
        className="flex-1"
      >
        <nav aria-label="Outras páginas">
          <ul className="m-0 list-none border-b border-night-line p-0 lg:mt-1.5">
            {LINKS.map((link) => (
              <li key={link.href} className="border-t border-night-line">
                <Link
                  href={link.href}
                  className="flex min-h-14 items-center text-[18px] font-semibold decoration-1 underline-offset-[6px] hover:underline"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </PageHero>
    </SiteShell>
  );
}

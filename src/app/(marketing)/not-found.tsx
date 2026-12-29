import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/marketing/page-hero";
import { botaoDourado, botaoGrande } from "@/components/marketing/styles";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Página não encontrada" };

const LINKS = [
  { id: "precos", href: "/precos", label: "Preços" },
  { id: "modelos", href: "/modelos", label: "Modelos grátis" },
  { id: "entrar", href: "/entrar", label: "Entrar na oficina" },
];

/** 404 do site. O cabeçalho e o rodapé vêm do layout. */
export default function NotFound() {
  return (
    <PageHero
      title="Esta página não existe"
      lead="O endereço pode ter mudado ou estar mal escrito."
      action={
        <Link href="/" data-clique="pagina-nao-existe:inicio" className={cn(botaoDourado, botaoGrande)}>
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
                data-clique={`pagina-nao-existe:${link.id}`}
                className="flex min-h-14 items-center text-[18px] font-semibold decoration-1 underline-offset-[6px] hover:underline"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </PageHero>
  );
}

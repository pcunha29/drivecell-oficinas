import { cn } from "@/lib/utils";
import { bitter } from "./fonts";
import { SiteClicks } from "./site-clicks";
import { AccountHeader, SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";

/** Raiz de qualquer página pública: letra, cores e foco do site, sempre em tema claro. */
export function SiteRoot({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn(bitter.className, "site flex min-h-dvh flex-col bg-white text-night [color-scheme:light]", className)}>
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-white focus:px-5 focus:py-3 focus:text-[16px] focus:text-night"
      >
        Saltar para o conteúdo
      </a>
      <SiteClicks />
      {children}
    </div>
  );
}

/**
 * Cabeçalho, conteúdo e rodapé. `account` troca o cabeçalho completo pelo que só tem o logótipo
 * (páginas da conta).
 */
export function SiteShell({ children, account }: { children: React.ReactNode; account?: boolean }) {
  return (
    <SiteRoot>
      {account ? <AccountHeader /> : <SiteHeader />}
      <main id="conteudo" tabIndex={-1} className="flex flex-1 scroll-mt-24 flex-col outline-none">
        {children}
      </main>
      <SiteFooter />
    </SiteRoot>
  );
}

import Link from "next/link";
import { DrivecellLogo } from "@/components/brand/drivecell-logo";
import { cn } from "@/lib/utils";
import { DemoButton } from "./demo-button";
import { MobileMenu, SiteNav } from "./site-nav";
import { botaoDourado, coluna } from "./styles";

function HeaderBar({ children, className }: { children?: React.ReactNode; className?: string }) {
  return (
    <header className={cn("z-40 bg-night text-white", className)}>
      <div className={cn(coluna, "flex h-16 items-center justify-between gap-3 lg:h-20")}>
        <Link
          href="/"
          aria-label="DriveCell Oficinas, início"
          data-clique="cabecalho:logotipo"
          className="inline-flex min-h-12 shrink-0 items-center"
        >
          <DrivecellLogo variant="white" height={24} priority heightClassName="h-[16px] md:h-[22px]" />
        </Link>
        {children}
      </div>
    </header>
  );
}

/** Logótipo, quatro links e o botão. No telemóvel fica preso em cima e os links vão para o menu. */
export function SiteHeader() {
  return (
    <HeaderBar className="max-lg:sticky max-lg:top-0">
      <div className="flex items-center gap-1 text-[16px] lg:gap-8">
        <SiteNav />
        <DemoButton
          origin="cabecalho"
          short
          className={cn(
            botaoDourado,
            "min-h-11 px-3.5 text-[15px] whitespace-nowrap max-[389px]:px-2.5 max-[359px]:hidden md:text-[16px] lg:min-h-12 lg:px-5",
          )}
        />
        <MobileMenu />
      </div>
    </HeaderBar>
  );
}

/** Só o logótipo: páginas da conta, onde sair a meio não ajuda. */
export function AccountHeader() {
  return <HeaderBar />;
}

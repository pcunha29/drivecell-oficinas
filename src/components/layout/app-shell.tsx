import { MobileNav } from "@/components/layout/mobile-nav";
import { pageContainer } from "@/lib/layout";
import { cn } from "@/lib/utils";

type AppShellProps = {
  header: React.ReactNode;
  /** Faixa por baixo do cabeçalho (avisos da conta, ou o convite da oficina de exemplo). */
  banner: React.ReactNode;
  isLoading?: boolean;
  children: React.ReactNode;
};

/** Cabeçalho, faixa, conteúdo e navegação do telemóvel. Usada pela app e pela oficina de exemplo. */
export function AppShell({ header, banner, isLoading, children }: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip pt-safe">
      {header}
      {banner}
      <main className={cn(pageContainer, "flex-1 py-5 pb-24 md:py-8 md:pb-8")}>
        {isLoading ? (
          <p className="py-16 text-center text-base text-muted-foreground">A carregar dados...</p>
        ) : (
          children
        )}
      </main>
      <MobileNav />
    </div>
  );
}

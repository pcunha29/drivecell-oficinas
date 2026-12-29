import type { Metadata } from "next";
import Link from "next/link";
import { DrivecellLogo } from "@/components/brand/drivecell-logo";
import { CarCard } from "@/components/marketing/car-card";
import { InterestForm } from "@/components/marketing/interest-form";
import { SiteRoot } from "@/components/marketing/site-shell";
import { coluna, h1, ligacao, metades } from "@/components/marketing/styles";
import { cn } from "@/lib/utils";

/**
 * Página de espera mostrada em / e /precos enquanto o modo "em construção"
 * estiver ligado no /admin/site (reescrita feita no middleware).
 */
export const metadata: Metadata = {
  title: { absolute: "DriveCell Oficinas - Brevemente" },
  description:
    "Estamos a afinar uma ferramenta para a tua oficina. Deixa o email e sabe primeiro quando abrirmos.",
  robots: { index: false, follow: false },
};

export default function EmConstrucaoPage() {
  return (
    <SiteRoot className="bg-night text-white">
      <header className={cn(coluna, "flex h-16 items-center justify-between gap-4 lg:h-20")}>
        <DrivecellLogo variant="white" height={24} priority heightClassName="h-[16px] md:h-[22px]" />
        <span className="text-[16px] text-on-dark-2">Brevemente</span>
      </header>

      <main
        id="conteudo"
        tabIndex={-1}
        className={cn(coluna, metades, "grid flex-1 content-start gap-y-12 pt-10 pb-12 outline-none md:pt-20 md:pb-24")}
      >
        <div>
          <h1 className={h1}>Estamos a afinar uma coisa para a tua oficina</h1>
          <p className="m-0 mt-6 max-w-[33em] text-[18px] leading-[1.6] text-pretty text-on-dark md:mt-8">
            Um quadro simples para saberes, a qualquer hora, que carros tens na oficina, o que falta fazer e quem já
            pagou. Deixa o email e és dos primeiros a experimentar.
          </p>
          <div className="mt-8 md:mt-10">
            <InterestForm />
          </div>
        </div>
        {/* A ficha de um carro ainda por preencher: um pedaço do que aí vem. */}
        <CarCard moment={1} className="w-full self-start lg:mt-2" />
      </main>

      <footer
        className={cn(coluna, "flex flex-wrap items-center justify-between gap-x-6 pb-4 text-[16px] text-on-dark-2")}
      >
        <span>© {new Date().getFullYear()} DriveCell Oficinas</span>
        <span>
          Já és cliente?{" "}
          <Link href="/entrar" data-clique="em-construcao:entrar" className={ligacao}>
            Entrar
          </Link>
        </span>
      </footer>
    </SiteRoot>
  );
}

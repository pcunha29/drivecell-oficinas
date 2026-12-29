import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/marketing/page-hero";
import { coluna, h2, h3, texto } from "@/components/marketing/styles";
import { MODELOS } from "@/content/modelos";
import { SITE_NAME } from "@/lib/site";
import { cn } from "@/lib/utils";

const title = "Modelos grátis para oficinas (PDF, Excel e Word)";
const description =
  "Modelos grátis para oficinas automóveis, em PDF, Excel e Word: folha de obra, ordem de reparação e orçamento. Prontos a imprimir, sem registo.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/modelos" },
  openGraph: {
    title,
    description,
    type: "website",
    locale: "pt_PT",
    siteName: SITE_NAME,
    url: "/modelos",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: SITE_NAME }],
  },
};

export default function ModelosPage() {
  return (
    <>
      <PageHero
        title="Modelos para a oficina, prontos a imprimir"
        lead="Folha de obra, ordem de reparação e orçamento, em PDF para imprimir, em Excel com as contas feitas e em Word para pôr o nome da oficina. Grátis e sem registo."
      />
      <section aria-labelledby="t-modelos" className={cn(coluna, "my-16 grid gap-y-8 md:my-28 lg:grid-cols-4 lg:gap-x-10")}>
        <h2 id="t-modelos" className={h2}>
          Escolha o modelo
        </h2>
        {/* No computador, uma folha por coluna a partir da 2.ª; no telemóvel, folha pequena à esquerda e texto à direita. */}
        <ul className="m-0 grid list-none gap-x-10 border-night/20 p-0 max-md:border-t md:grid-cols-3 lg:col-span-3 lg:mt-2">
          {MODELOS.map((m) => (
            <li key={m.id} className="border-night/20 max-md:border-b">
              <Link
                href={m.path}
                data-clique={`modelos:${m.id}`}
                className="group grid grid-cols-[104px_minmax(0,1fr)] gap-x-5 max-md:py-6 md:block"
              >
                <Image
                  src={m.image.src}
                  alt=""
                  width={m.image.width}
                  height={m.image.height}
                  sizes="(min-width: 768px) 244px, 104px"
                  className="h-auto w-full border border-line transition-colors group-hover:border-night"
                />
                <span className="block md:mt-5">
                  <span className={cn(h3, "block decoration-1 underline-offset-[6px] group-hover:underline")}>{m.name}</span>
                  <span className={cn(texto, "mt-2 block")}>{m.summary}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

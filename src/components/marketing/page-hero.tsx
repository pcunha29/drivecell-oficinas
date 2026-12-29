import { cn } from "@/lib/utils";
import { coluna, h1, metades } from "./styles";

type Props = {
  title: string;
  lead: React.ReactNode;
  /** Por baixo da introdução, na metade esquerda (ex.: o botão). */
  action?: React.ReactNode;
  /** Metade direita, com linhas finas (ex.: preço, ficheiros). */
  children?: React.ReactNode;
  className?: string;
};

/** Bloco azul-marinho que abre cada página: título, introdução à esquerda e factos à direita. */
export function PageHero({ title, lead, action, children, className }: Props) {
  return (
    <section className={cn("bg-night text-white", className)}>
      <div className={cn(coluna, metades, "grid gap-10 pt-10 pb-12 md:pt-20 md:pb-24 lg:gap-y-8")}>
        <h1 className={cn(h1, "max-w-[15em] lg:col-span-2")}>{title}</h1>
        <div className="max-lg:-mt-4">
          <p className="m-0 max-w-[33em] text-[18px] leading-[1.6] text-pretty text-on-dark">{lead}</p>
          {action && <div className="mt-8 md:mt-10">{action}</div>}
        </div>
        {children}
      </div>
    </section>
  );
}

import { clickName } from "@/lib/analytics/site";
import { cn } from "@/lib/utils";
import { coluna, entreSeccoes, h2, h3, metades, texto } from "./styles";

type Props = {
  /** Âncora da secção. */
  id: string;
  title: string;
  items: readonly { q: string; a: string }[];
  /** Botão por baixo do título (no telemóvel, no fim das perguntas). */
  action?: React.ReactNode;
};

/** Título à esquerda, perguntas fechadas à direita; abrem com um toque. */
export function FaqSection({ id, title, items, action }: Props) {
  return (
    <section
      id={id}
      aria-labelledby={`t-${id}`}
      className={cn(coluna, metades, entreSeccoes, "grid scroll-mt-20 gap-y-8 lg:scroll-mt-8 lg:grid-rows-[auto_1fr]")}
    >
      <h2 id={`t-${id}`} className={h2}>
        {title}
      </h2>
      <div className="border-t border-night/20 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-2">
        {items.map((item) => (
          <details key={item.q} className="group border-b border-night/20">
            <summary
              data-clique={`pergunta:${clickName(item.q)}`}
              className="flex min-h-18 cursor-pointer list-none items-center justify-between gap-4 py-4 [&::-webkit-details-marker]:hidden"
            >
              <h3 className={h3}>{item.q}</h3>
              <svg
                width="22"
                height="22"
                viewBox="0 0 22 22"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
                className="shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none"
              >
                <path d="M4 8l7 7 7-7" />
              </svg>
            </summary>
            <p className={cn(texto, "pb-6")}>{item.a}</p>
          </details>
        ))}
      </div>
      {action && <div className="self-start">{action}</div>}
    </section>
  );
}

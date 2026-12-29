import { cn } from "@/lib/utils";
import { duasMargens, texto } from "./estilos";

/**
 * Título que abre com um toque. No telemóvel a seta fica à direita; no computador,
 * com `junto`, fica na segunda margem, perto do nome.
 */
export function Abre({
  titulo,
  children,
  junto,
  className,
  tituloClassName,
}: {
  titulo: string;
  children: React.ReactNode;
  junto?: boolean;
  className?: string;
  tituloClassName: string;
}) {
  return (
    <details className={cn("group", className)}>
      <summary
        className={cn(
          "flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-2 [&::-webkit-details-marker]:hidden",
          junto && cn(duasMargens, "md:min-h-12 md:gap-0 md:py-0"),
        )}
      >
        <h3 className={tituloClassName}>{titulo}</h3>
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="shrink-0 text-night group-open:rotate-180"
        >
          <path d="M5 9l7 7 7-7" />
        </svg>
      </summary>
      <p className={cn(texto, "max-w-[600px] pt-1 pb-5")}>{children}</p>
    </details>
  );
}

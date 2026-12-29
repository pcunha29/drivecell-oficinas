"use client";

import Link from "next/link";
import { exampleVisit, trackExampleOpen, type ExampleOrigin } from "@/lib/analytics/events";
import { EXAMPLE_PATH } from "@/lib/example/mode";

type Props = {
  origin: ExampleOrigin;
  className?: string;
  children: React.ReactNode;
};

/**
 * Abre a oficina de exemplo (/exemplo) e conta nas estatísticas de onde veio o clique. Aberta noutro separador
 * (Ctrl, Cmd ou Shift), é lá que se conta a entrada (trackExampleEntry), para não contar duas vezes.
 */
export function ExampleLink({ origin, className, children }: Props) {
  return (
    <Link
      href={EXAMPLE_PATH}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        exampleVisit.countedByClick = true;
        trackExampleOpen(origin);
      }}
      className={className}
    >
      {children}
    </Link>
  );
}

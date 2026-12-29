"use client";

import Link from "next/link";
import { trackExampleOpen, type ExampleOrigin } from "@/lib/analytics/events";
import { EXAMPLE_PATH } from "@/lib/example/mode";

type Props = {
  origin: ExampleOrigin;
  className?: string;
  children: React.ReactNode;
};

/** Abre a oficina de exemplo (/exemplo) e conta nas estatísticas de onde veio o clique. */
export function ExampleLink({ origin, className, children }: Props) {
  return (
    <Link href={EXAMPLE_PATH} onClick={() => trackExampleOpen(origin)} className={className}>
      {children}
    </Link>
  );
}

import type { ReactNode } from "react";
import { SiteShell } from "@/components/marketing/site-shell";

/** Páginas da conta (fora da app): cabeçalho só com o logótipo, para não desviar a meio. */
export default function ContaLayout({ children }: { children: ReactNode }) {
  return <SiteShell account>{children}</SiteShell>;
}

import type { ReactNode } from "react";
import { SiteShell } from "@/components/marketing/site-shell";

/** Entrada (/entrar): mesmo cabeçalho e rodapé do resto do site. */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}

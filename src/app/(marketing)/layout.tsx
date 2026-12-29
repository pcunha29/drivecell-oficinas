import { SiteShell } from "@/components/marketing/site-shell";

/** Layout do site público. A linguagem visual está em src/components/marketing/LINGUAGEM-VISUAL.md. */
export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}

import type { Metadata } from "next";
import { ExampleShell } from "@/components/example/example-shell";

/** Fora do Google: quem pesquisa deve chegar à página inicial, que explica o programa. */
export const metadata: Metadata = {
  title: { default: "Oficina de exemplo", template: "%s · Oficina de exemplo" },
  description: "Experimenta a DriveCell numa oficina de exemplo, sem criar conta. Mexe à vontade: os dados são inventados.",
  robots: { index: false, follow: true },
};

/** Oficina de exemplo: os ecrãs de /app com dados inventados, sem conta. Ver src/lib/example/mode.ts. */
export default function ExampleLayout({ children }: { children: React.ReactNode }) {
  return <ExampleShell>{children}</ExampleShell>;
}

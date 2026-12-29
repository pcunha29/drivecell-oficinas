import type { Metadata } from "next";
import { notFound } from "next/navigation";

/** Protótipos da homepage: só para escolher em local ou em pré-visualização, nunca em produção. */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function PrototiposLayout({ children }: { children: React.ReactNode }) {
  if (process.env.VERCEL_ENV === "production") notFound();
  return children;
}

import { notFound } from "next/navigation";

/**
 * Apanha os endereços que não existem e mostra o 404 do site (../not-found.tsx).
 * Um not-found.tsx na raiz fazia o mesmo, mas obrigava a app e o admin a carregar a letra do site.
 */
export default function UnknownPage() {
  notFound();
}

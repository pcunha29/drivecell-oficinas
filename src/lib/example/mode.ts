/**
 * Oficina de exemplo (/exemplo): os ecrãs verdadeiros da app, sem conta e com dados inventados.
 *
 * O que decide se se está no exemplo é o endereço, não uma variável que pudesse ficar esquecida:
 * dentro de /exemplo os repositórios usam `repository.ts` (memória do separador) e o cliente da
 * Supabase recusa-se a abrir (`src/lib/supabase/client.ts`). Assim, um ecrã novo que se esqueça do
 * exemplo dá erro em vez de ler ou gravar numa oficina a sério, mesmo com sessão iniciada.
 */
export const EXAMPLE_PATH = "/exemplo";

export function isExamplePath(pathname: string): boolean {
  return pathname === EXAMPLE_PATH || pathname.startsWith(`${EXAMPLE_PATH}/`);
}

/** Só no browser; no servidor é sempre falso (a oficina de exemplo não carrega dados no servidor). */
export function isExampleMode(): boolean {
  return typeof window !== "undefined" && isExamplePath(window.location.pathname);
}

/** Carregado só quando é preciso, para a app a sério não levar os dados de exemplo. */
export const loadExample = () => import("./repository");

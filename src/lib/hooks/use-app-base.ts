"use client";

import { usePathname } from "next/navigation";
import { EXAMPLE_PATH, isExamplePath } from "@/lib/example/mode";

/**
 * Início dos endereços da app: os mesmos ecrãs servem /app (com sessão) e /exemplo (oficina de exemplo).
 * As ligações entre ecrãs usam-no para não saltarem de uma para a outra.
 */
export function useAppBase(): "/app" | typeof EXAMPLE_PATH {
  return isExamplePath(usePathname()) ? EXAMPLE_PATH : "/app";
}

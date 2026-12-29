"use client";

import { useCallback, useSyncExternalStore } from "react";

/** `null` enquanto ainda não se sabe (no servidor), depois verdadeiro ou falso. */
export function useMedia(query: string): boolean | null {
  const subscrever = useCallback(
    (avisar: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", avisar);
      return () => mq.removeEventListener("change", avisar);
    },
    [query],
  );
  return useSyncExternalStore<boolean | null>(
    subscrever,
    () => window.matchMedia(query).matches,
    () => null,
  );
}

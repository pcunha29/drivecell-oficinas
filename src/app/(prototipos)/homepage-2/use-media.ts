"use client";

import { useCallback, useSyncExternalStore } from "react";

/** Media query em React. No servidor e até à hidratação devolve null. */
export function useMedia(query: string): boolean | null {
  const subscrever = useCallback(
    (avisar: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", avisar);
      return () => mq.removeEventListener("change", avisar);
    },
    [query],
  );
  return useSyncExternalStore<boolean | null>(subscrever, () => window.matchMedia(query).matches, () => null);
}

"use client";

import { useEffect } from "react";
import { trackSiteClick } from "@/lib/analytics/site";

/** Ouve os cliques em tudo o que tem `data-clique` nas páginas do site (ver src/lib/analytics/site.ts). */
export function SiteClicks() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const el = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-clique]") : null;
      if (!el?.dataset.clique) return;
      // Perguntas e índice: só conta abrir. Neste momento ainda está como estava antes do clique.
      if (el.tagName === "SUMMARY" && el.closest("details")?.open) return;
      trackSiteClick(el.dataset.clique, window.location.pathname);
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}

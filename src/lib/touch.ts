import type { BaseSyntheticEvent } from "react";

/** Ecrã tátil: o ponteiro principal é o dedo (telemóvel ou tablet). */
export const isTouch = () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

/**
 * Formulário com erros: com o dedo, mostra o primeiro campo por corrigir sem lhe pôr o cursor, porque isso
 * abria logo a lista ou o teclado do telemóvel. Usa-se com `shouldFocusError: !isTouch()`; com rato e teclado
 * continua a ser o formulário a pôr o cursor no campo.
 */
export function showFirstError(_errors: unknown, event?: BaseSyntheticEvent) {
  const form: unknown = event?.target;
  if (!isTouch() || !(form instanceof HTMLElement)) return;
  // Os campos só ficam marcados depois de o formulário se redesenhar com os erros.
  window.setTimeout(() => {
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    form
      .querySelector('[aria-invalid="true"]')
      ?.scrollIntoView({ block: "center", behavior: smooth ? "smooth" : "auto" });
  }, 60);
}

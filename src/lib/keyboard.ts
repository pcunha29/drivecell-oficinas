/** Abaixo disto não é o teclado: é a barra do browser a aparecer ou a desaparecer. */
const MIN_KEYBOARD = 120;

/** Altura do ecrã tapada pelo teclado do telemóvel, em px. Zero se não houver teclado aberto. */
export function keyboardHeight() {
  const view = window.visualViewport;
  if (!view || view.scale > 1.01) return 0;
  const hidden = window.innerHeight - view.height;
  return hidden > MIN_KEYBOARD ? hidden : 0;
}

type Edges = { fieldTop: number; buttonBottom: number; top: number; bottom: number };

/**
 * Quanto é preciso deslizar para o botão ficar acima do teclado, sem esconder o campo onde se está a escrever.
 * Nunca desliza para trás.
 */
export function scrollToShowBoth({ fieldTop, buttonBottom, top, bottom }: Edges) {
  return Math.max(0, Math.min(buttonBottom - bottom, fieldTop - top));
}

const GAP = 12;

/**
 * O teclado dos números não tem tecla de enviar e tapava o botão. Enquanto se escreve em `field`, desliza a janela (ou
 * a página) para o campo e o botão se verem os dois. `top` é o que está fixo em cima. Devolve a função que desliga.
 */
export function keepAboveKeyboard(field: HTMLElement, button: HTMLElement, top: number) {
  const view = window.visualViewport;
  if (!view) return () => {};
  const scroller: Element | Window = field.closest("dialog") ?? window;
  let frame = 0;

  const adjust = () => {
    cancelAnimationFrame(frame);
    // Um instante depois, para a janela já ter ganho a folga do teclado.
    frame = requestAnimationFrame(() => {
      if (!keyboardHeight()) return;
      const by = scrollToShowBoth({
        fieldTop: field.getBoundingClientRect().top,
        buttonBottom: button.getBoundingClientRect().bottom,
        top: view.offsetTop + top + GAP,
        bottom: view.offsetTop + view.height - GAP,
      });
      if (by > 0) scroller.scrollBy({ top: by, behavior: "instant" });
    });
  };

  view.addEventListener("resize", adjust);
  // Se o teclado já estava aberto (vinha de outro campo), não há mudança de tamanho para ouvir.
  const timers = [100, 400].map((ms) => window.setTimeout(adjust, ms));
  return () => {
    view.removeEventListener("resize", adjust);
    timers.forEach((timer) => window.clearTimeout(timer));
    cancelAnimationFrame(frame);
  };
}

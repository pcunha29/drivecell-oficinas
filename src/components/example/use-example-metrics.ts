"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  closeExampleWindow,
  openExampleWindow,
  startExampleDrag,
  trackExampleClick,
  trackExampleEntry,
  trackExampleScreen,
  trackExampleSearch,
  type DragGrip,
  type ExampleWindow,
} from "@/lib/analytics/example";

/** O que recebe cliques. O mais próximo do toque é que conta: um carro dentro de um dia não é "horário livre". */
const CLICKABLE = "a, button, select, [role^='menuitem'], [data-medir]";
/** Abaixo disto foi um toque, não um arrasto (o mesmo que o quadro usa). */
const DRAG_DISTANCE = 8;

const closest = (event: Event, selector: string) =>
  event.target instanceof Element ? event.target.closest<HTMLElement>(selector) : null;

/** Erros a medir nunca chegam à página. */
const quietly =
  <E,>(handler: (event: E) => void) =>
  (event: E) => {
    try {
      handler(event);
    } catch {
      // Sem estatística, a oficina de exemplo continua a funcionar.
    }
  };

/**
 * Ouve a página inteira num só sítio e lê os atributos dos ecrãs partilhados com a app:
 * `data-medir` (cliques), `data-janela`/`data-nova` (janelas) e `data-arrasta` (pegas). Em /app ninguém os lê.
 */
function watchExample(): () => void {
  const stop = new AbortController();
  const options = { capture: true, signal: stop.signal };
  const windows = new Map<Element, ExampleWindow>();
  const windowOf = (event: Event) => windows.get(closest(event, "[data-janela]") as Element);

  document.addEventListener(
    "click",
    quietly((event: MouseEvent) => {
      const el = closest(event, CLICKABLE);
      if (!el || el instanceof HTMLSelectElement) return;
      const medir = el.dataset.medir;
      if (medir) trackExampleClick(medir, el instanceof HTMLAnchorElement ? el.href : "");
      // Interruptores e linhas de peças mexem no formulário sem passar pelos campos.
      const opened = windowOf(event);
      if (opened && (el.getAttribute("role") === "switch" || medir?.startsWith("ordem:"))) opened.touched = true;
    }),
    options,
  );

  document.addEventListener(
    "change",
    quietly((event: Event) => {
      if (event.target instanceof HTMLSelectElement && event.target.dataset.medir) {
        trackExampleClick(event.target.dataset.medir);
      }
    }),
    options,
  );

  document.addEventListener(
    "input",
    quietly((event: Event) => {
      if (closest(event, "[data-medir='pesquisa']")) return trackExampleSearch();
      const opened = windowOf(event);
      if (!opened) return;
      if (closest(event, "[data-nota]")) opened.draftNote = (event.target as HTMLTextAreaElement).value.trim() !== "";
      else opened.touched = true;
    }),
    options,
  );

  let drag: { x: number; y: number; drop: () => void; opened?: ExampleWindow } | null = null;
  document.addEventListener(
    "pointerdown",
    quietly((event: PointerEvent) => {
      const grip = closest(event, "[data-arrasta]")?.dataset.arrasta as DragGrip | undefined;
      // Com o dedo, puxar pelo cartão é deslizar a página; com o rato é querer arrastá-lo.
      const missed = event.pointerType === "mouse" && closest(event, "[data-order-id]") && !closest(event, "button");
      const what = grip ?? (missed ? "fora_da_pega" : null);
      drag = what && { x: event.clientX, y: event.clientY, drop: startExampleDrag(what), opened: windowOf(event) };
    }),
    options,
  );
  document.addEventListener(
    "pointerup",
    quietly((event: PointerEvent) => {
      const done = drag;
      drag = null;
      if (!done || Math.hypot(event.clientX - done.x, event.clientY - done.y) <= DRAG_DISTANCE) return;
      if (done.opened) done.opened.touched = true;
      done.drop();
    }),
    options,
  );

  // As janelas e os menus aparecem e desaparecem como filhos diretos do <body>.
  const observer = new MutationObserver(
    quietly((records: MutationRecord[]) => {
      for (const { addedNodes, removedNodes } of records) {
        for (const node of addedNodes) {
          if (!(node instanceof HTMLElement)) continue;
          const el = node.matches("[data-janela]") ? node : node.querySelector<HTMLElement>("[data-janela]");
          const opened = el && openExampleWindow(el.dataset.janela ?? "", el.dataset.nova === "true");
          if (el && opened) windows.set(el, opened);
        }
        for (const node of removedNodes) {
          const opened = windows.get(node as Element);
          if (!opened) continue;
          windows.delete(node as Element);
          closeExampleWindow(opened);
        }
      }
    }),
  );
  observer.observe(document.body, { childList: true });

  return () => {
    stop.abort();
    observer.disconnect();
  };
}

/** Estatísticas da oficina de exemplo. Usado só pelo <ExampleShell>. */
export function useExampleMetrics() {
  const pathname = usePathname();
  useEffect(() => trackExampleEntry(), []);
  useEffect(() => trackExampleScreen(pathname), [pathname]);
  useEffect(() => watchExample(), []);
}

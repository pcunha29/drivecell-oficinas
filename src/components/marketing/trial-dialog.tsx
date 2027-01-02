"use client";

import { X } from "lucide-react";
import { useId, useLayoutEffect, useRef } from "react";
import { keyboardHeight } from "@/lib/keyboard";
import { PRICING } from "@/lib/pricing";
import type { TrialOrigin } from "@/lib/trial-request";
import { isTouch } from "@/lib/touch";
import { cn } from "@/lib/utils";
import { useTrialRequestStore } from "@/stores/trial-request-store";
import { h3 } from "./styles";
import { TrialForm } from "./trial-form";

type Props = { origin: TrialOrigin; message?: string; onClose: () => void };

/** O browser sabe abrir janelas destas? (Safari a partir do 15.4.) Se não, o botão leva ao bloco de contacto. */
export const canOpenDialog = () => typeof HTMLDialogElement === "function" && "showModal" in HTMLDialogElement.prototype;

/**
 * Janela com o formulário dos dias grátis, por cima da página onde se está. É o <dialog> do browser: prende o foco,
 * fecha com Escape e devolve o foco ao botão. No telemóvel ocupa o ecrã quase todo e tem altura fixa, para os botões
 * não fugirem do dedo quando aparece o campo do contacto.
 */
export function TrialDialog({ origin, message, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const pressedOutside = useRef(false);
  const titleId = useId();
  const sent = useTrialRequestStore((state) => state.sent !== null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    // Com o dedo, pôr o cursor no primeiro campo abria logo o teclado por cima do formulário.
    const first = dialog.querySelector<HTMLElement>('input[name="oficina"]');
    (isTouch() || !first ? titleRef.current : first)?.focus({ preventScroll: true });

    // A página por trás não desliza nem salta quando a barra de deslocamento desaparece.
    const root = document.documentElement;
    const { overflow, paddingRight } = root.style;
    const scrollbar = window.innerWidth - root.clientWidth;
    root.style.overflow = "hidden";
    if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`;

    // O teclado do telemóvel tapa o fim da janela: dá-lhe folga para o que lá está poder subir.
    const view = window.visualViewport;
    const scrollY = window.scrollY;
    const makeRoom = () => (dialog.style.paddingBottom = `${keyboardHeight()}px`);
    view?.addEventListener("resize", makeRoom);
    return () => {
      view?.removeEventListener("resize", makeRoom);
      root.style.overflow = overflow;
      root.style.paddingRight = paddingRight;
      // O iPhone desliza a página por trás quando o teclado abre: volta ao sítio onde estava.
      if (Math.abs(window.scrollY - scrollY) > 1) window.scrollTo({ top: scrollY, behavior: "instant" });
    };
  }, []);

  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      // Tocar fora fecha; arrastar o rato de dentro para fora (a selecionar texto) não.
      onPointerDown={(e) => (pressedOutside.current = e.target === ref.current)}
      onClick={(e) => pressedOutside.current && e.target === ref.current && close()}
      className={cn(
        "site fixed inset-x-0 top-auto bottom-0 m-0 max-h-none w-full max-w-none overflow-y-auto overscroll-contain rounded-t-[12px] border-0 bg-night p-0 text-left text-[18px] leading-[1.6] font-normal tracking-normal whitespace-normal text-white [color-scheme:light] backdrop:bg-black/60",
        // Depois de enviado só há duas linhas: a janela encolhe.
        sent ? "h-fit" : "h-[calc(100dvh-0.5rem)]",
        "sm:inset-0 sm:m-auto sm:h-fit sm:max-h-[calc(100dvh-2rem)] sm:max-w-[600px] sm:rounded-[12px]",
      )}
    >
      <div className="px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-10 sm:pb-10">
        <div className="sticky top-0 z-10 -mx-5 flex items-start justify-between gap-3 bg-night px-5 pt-4 pb-3 sm:-mx-10 sm:px-10 sm:pt-8 sm:pb-5">
          <h2 ref={titleRef} id={titleId} tabIndex={-1} className={cn(h3, "pt-2.5 outline-none")}>
            Pede os teus {PRICING.trialDays} dias grátis
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="Fechar"
            data-clique="formulario:fechar"
            className="-mr-3 inline-flex size-12 shrink-0 cursor-pointer touch-manipulation items-center justify-center border-0 bg-transparent text-current"
          >
            <X className="size-6" strokeWidth={2} aria-hidden />
          </button>
        </div>
        <TrialForm origin={origin} message={message} onClose={close} />
      </div>
    </dialog>
  );
}

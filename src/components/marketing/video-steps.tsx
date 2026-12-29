"use client";

/**
 * Quatro passos com vídeo. O vídeo avança sozinho para o passo seguinte, só toca quando se vê,
 * e tocar num passo salta para ele. As frases estão sempre à vista.
 * Cada ecrã só descarrega a sua versão (computador ou telemóvel).
 */
import { getImageProps } from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { VideoStep } from "@/content/homepage";
import { cn } from "@/lib/utils";
import { nomeETexto, texto } from "./styles";

const MOBILE = "(max-width: 767px)";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function useMedia(query: string) {
  const subscribe = useCallback(
    (notify: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", notify);
      return () => mq.removeEventListener("change", notify);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}

function Poster({ step, visible }: { step: VideoStep; visible: boolean }) {
  const { props: desktop } = getImageProps({ src: step.desktop.poster, alt: "", width: 1280, height: 672, sizes: "(min-width: 1160px) 1096px, 100vw" });
  const { props: mobile } = getImageProps({ src: step.mobile.poster, alt: "", width: 512, height: 640, sizes: "100vw" });
  return (
    <picture>
      <source media={MOBILE} srcSet={mobile.srcSet} sizes={mobile.sizes} />
      <img {...desktop} alt="" className={cn("absolute inset-0 size-full object-cover", visible ? "opacity-100" : "opacity-0")} />
    </picture>
  );
}

export function VideoSteps({ steps, className }: { steps: VideoStep[]; className?: string }) {
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [stopped, setStopped] = useState(false);
  const mobile = useMedia(MOBILE);
  const reducedMotion = useMedia(REDUCED_MOTION);
  const boxRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // O vídeo só se descarrega perto do ecrã e só toca quando se vê.
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const nearObserver = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "400px" });
    const visibleObserver = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.4 });
    nearObserver.observe(box);
    visibleObserver.observe(box);
    return () => {
      nearObserver.disconnect();
      visibleObserver.disconnect();
    };
  }, []);

  const step = steps[active];
  const clip = mobile ? step.mobile : step.desktop;

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (visible && !stopped && !reducedMotion) void el.play().catch(() => {});
    else el.pause();
  }, [visible, stopped, reducedMotion, near, clip]);

  const goTo = (i: number) => {
    setProgress(0);
    setActive(i);
    if (i === active && videoRef.current) videoRef.current.currentTime = 0;
  };

  const toggleLabel = stopped ? "Continuar" : "Parar";

  return (
    <div className={className}>
      <div
        ref={boxRef}
        id="video-passos"
        className="relative aspect-[4/5] scroll-mt-20 overflow-hidden rounded-[8px] border border-line md:aspect-[1280/672]"
      >
        {steps.map((s, i) => (
          <Poster key={s.title} step={s} visible={i === active} />
        ))}
        {near && (
          <video
            key={clip.mp4}
            ref={videoRef}
            className="absolute inset-0 size-full object-cover"
            muted
            playsInline
            preload={reducedMotion ? "none" : "auto"}
            controls={reducedMotion}
            poster={clip.poster}
            aria-label={`Vídeo: ${step.title}`}
            onTimeUpdate={(e) => {
              const { currentTime, duration } = e.currentTarget;
              if (duration) setProgress(currentTime / duration);
            }}
            onEnded={() => goTo((active + 1) % steps.length)}
          >
            <source src={clip.webm} type="video/webm" />
            <source src={clip.mp4} type="video/mp4" />
          </video>
        )}
      </div>

      <div className="relative mt-4">
        <button
          type="button"
          onClick={() => setStopped((v) => !v)}
          aria-label={`${toggleLabel} o vídeo`}
          data-clique={stopped ? "video:continuar" : "video:parar"}
          className="absolute top-0.5 right-0 z-10 inline-flex min-h-12 min-w-12 cursor-pointer items-center justify-end border-0 bg-transparent p-0 text-[16px] text-ink-2 underline decoration-1 underline-offset-[5px] hover:decoration-2 motion-reduce:hidden"
        >
          {toggleLabel}
        </button>
        <ol className="m-0 list-none p-0">
          {steps.map((s, i) => (
            <li key={s.title}>
              <button
                type="button"
                aria-current={i === active ? "step" : undefined}
                aria-controls="video-passos"
                data-clique={`video:passo-${i + 1}`}
                onClick={() => {
                  goTo(i);
                  setStopped(false);
                  // No telemóvel o vídeo pode já ter passado para cima.
                  boxRef.current?.scrollIntoView({ block: "nearest" });
                }}
                className={cn("relative block min-h-14 w-full cursor-pointer border-0 bg-transparent py-3 text-left", nomeETexto)}
              >
                <span className="block text-[18px] leading-[1.6] font-semibold">{s.title}</span>
                <span className={cn(texto, "block")}>{s.text}</span>
                {i === active && (
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] bg-line">
                    <span
                      className="block h-full origin-left bg-gold transition-transform duration-300 ease-linear motion-reduce:transition-none"
                      style={{ transform: `scaleX(${reducedMotion ? 1 : progress})` }}
                    />
                  </span>
                )}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

"use client";

/**
 * Quatro passos com vídeo. O vídeo avança sozinho para o passo seguinte, só toca quando
 * se vê, e tocar num passo salta para ele. As frases estão sempre à vista.
 * Cada ecrã só descarrega a sua versão (computador ou telemóvel).
 */
import { getImageProps } from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { BotaoParar } from "./botao-parar";
import { duasMargens, texto } from "./estilos";

type Clip = { mp4: string; webm: string; poster: string };
export type Passo = { title: string; text: string; desktop: Clip; mobile: Clip };

const TELEMOVEL = "(max-width: 767px)";
const SEM_MOVIMENTO = "(prefers-reduced-motion: reduce)";

function useMedia(pergunta: string) {
  const ouvir = useCallback(
    (avisa: () => void) => {
      const mq = window.matchMedia(pergunta);
      mq.addEventListener("change", avisa);
      return () => mq.removeEventListener("change", avisa);
    },
    [pergunta],
  );
  return useSyncExternalStore(ouvir, () => window.matchMedia(pergunta).matches, () => false);
}

function Fixa({ passo, visivel }: { passo: Passo; visivel: boolean }) {
  const { props: grande } = getImageProps({ src: passo.desktop.poster, alt: "", width: 1280, height: 672, sizes: "960px" });
  const { props: pequena } = getImageProps({ src: passo.mobile.poster, alt: "", width: 512, height: 640, sizes: "100vw" });
  return (
    <picture>
      <source media={TELEMOVEL} srcSet={pequena.srcSet} sizes={pequena.sizes} />
      <img
        {...grande}
        alt=""
        className={cn("absolute inset-0 size-full object-cover", visivel ? "opacity-100" : "opacity-0")}
      />
    </picture>
  );
}

export function Passos({ passos, className }: { passos: Passo[]; className?: string }) {
  const [ativo, setAtivo] = useState(0);
  const [avanco, setAvanco] = useState(0);
  const [perto, setPerto] = useState(false);
  const [visivel, setVisivel] = useState(false);
  const [parado, setParado] = useState(false);
  const telemovel = useMedia(TELEMOVEL);
  const semMovimento = useMedia(SEM_MOVIMENTO);
  const caixaRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // O vídeo só se descarrega perto do ecrã e só toca quando se vê.
  useEffect(() => {
    const el = caixaRef.current;
    if (!el) return;
    const chegar = new IntersectionObserver(([e]) => e.isIntersecting && setPerto(true), { rootMargin: "400px" });
    const ver = new IntersectionObserver(([e]) => setVisivel(e.isIntersecting), { threshold: 0.4 });
    chegar.observe(el);
    ver.observe(el);
    return () => {
      chegar.disconnect();
      ver.disconnect();
    };
  }, []);

  const passo = passos[ativo];
  const clip = telemovel ? passo.mobile : passo.desktop;

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (visivel && !parado && !semMovimento) void v.play().catch(() => {});
    else v.pause();
  }, [visivel, parado, semMovimento, perto, clip]);

  const irPara = (i: number) => {
    setAvanco(0);
    setAtivo(i);
    if (i === ativo && videoRef.current) videoRef.current.currentTime = 0;
  };

  return (
    <div className={className}>
      <div
        ref={caixaRef}
        id="video-passos"
        className="relative aspect-[4/5] scroll-mt-20 overflow-hidden rounded-[8px] border border-line md:aspect-[1280/672]"
      >
        {passos.map((p, i) => (
          <Fixa key={p.title} passo={p} visivel={i === ativo} />
        ))}
        {perto && (
          <video
            key={clip.mp4}
            ref={videoRef}
            className="absolute inset-0 size-full object-cover"
            muted
            playsInline
            preload={semMovimento ? "none" : "auto"}
            controls={semMovimento}
            poster={clip.poster}
            aria-label={`Vídeo: ${passo.title}`}
            onTimeUpdate={(e) => {
              const v = e.currentTarget;
              if (v.duration) setAvanco(v.currentTime / v.duration);
            }}
            onEnded={() => irPara((ativo + 1) % passos.length)}
          >
            <source src={clip.webm} type="video/webm" />
            <source src={clip.mp4} type="video/mp4" />
          </video>
        )}
      </div>

      <div className="relative mt-4">
        <BotaoParar
          parado={parado}
          alvo="o vídeo"
          onClick={() => setParado(!parado)}
          className="absolute top-0.5 right-0 z-10"
        />
        <ol className="m-0 list-none p-0">
          {passos.map((p, i) => (
            <li key={p.title}>
              <button
                type="button"
                aria-current={i === ativo ? "step" : undefined}
                aria-controls="video-passos"
                onClick={() => {
                  irPara(i);
                  setParado(false);
                  // No telemóvel o vídeo pode já ter passado para cima.
                  caixaRef.current?.scrollIntoView({ block: "nearest" });
                }}
                className={cn("relative block min-h-14 w-full cursor-pointer border-0 bg-transparent py-3 text-left md:items-baseline", duasMargens)}
              >
                <span className="block text-[18px] leading-[1.6] font-medium text-ink">{p.title}</span>
                <span className={cn(texto, "block")}>{p.text}</span>
                {i === ativo && (
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] bg-line">
                    <span
                      className="block h-full origin-left bg-gold transition-transform duration-300 ease-linear motion-reduce:transition-none"
                      style={{ transform: `scaleX(${semMovimento ? 1 : avanco})` }}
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

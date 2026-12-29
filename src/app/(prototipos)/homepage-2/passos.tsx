"use client";

/**
 * Quatro passos: um vídeo à largura toda e, por baixo, os passos como capítulos dele.
 * O traço dourado enche com o vídeo; no fim passa ao passo seguinte. Tocar num passo salta para ele.
 * Só toca quando está visível. Com "reduzir movimento" fica a imagem fixa e os controlos do vídeo.
 */
import { useEffect, useRef, useState } from "react";
import { BotaoPausa } from "./botao-pausa";
import { t } from "./estilo";
import { useMedia } from "./use-media";

type Clip = { mp4: string; webm: string; poster: string };
type Passo = { title: string; text: string; desktop: Clip; mobile: Clip };

export function Passos({ passos }: { passos: Passo[] }) {
  const [ativo, setAtivo] = useState(0);
  const [progresso, setProgresso] = useState(0);
  const [visivel, setVisivel] = useState(false);
  const [parado, setParado] = useState(false);
  const telemovel = useMedia("(max-width: 767px)");
  const semMovimento = useMedia("(prefers-reduced-motion: reduce)");
  const molduraRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = molduraRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisivel(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (visivel && !parado && !semMovimento) {
      // O browser pode recusar (por exemplo, com pouca bateria): o botão passa a "Continuar".
      v.play().catch((e: DOMException) => {
        if (e.name === "NotAllowedError") setParado(true);
      });
    } else v.pause();
  }, [visivel, parado, semMovimento, ativo, telemovel]);

  const irPara = (i: number) => {
    if (i === ativo && videoRef.current) videoRef.current.currentTime = 0;
    setProgresso(0);
    setAtivo(i);
  };

  const seguinte = (ativo + 1) % passos.length;
  const passo = passos[ativo];
  const clip = telemovel ? passo.mobile : passo.desktop;

  return (
    <div>
      <div
        ref={molduraRef}
        className="relative aspect-[4/5] w-full scroll-mt-20 overflow-hidden rounded-[8px] border border-line md:aspect-[1280/672]"
      >
        {/* Imagem fixa por baixo, enquanto o vídeo carrega. A do passo seguinte já vai a caminho. */}
        {passos.map((p, i) =>
          i === ativo || i === seguinte ? (
            <picture key={p.title}>
              <source media="(max-width: 767px)" srcSet={p.mobile.poster} />
              <img
                src={p.desktop.poster}
                alt=""
                loading="lazy"
                decoding="async"
                className={`absolute inset-0 size-full object-cover ${i === ativo ? "" : "opacity-0"}`}
              />
            </picture>
          ) : null,
        )}
        {telemovel !== null && (
          <video
            key={clip.mp4}
            id="video-passos"
            ref={videoRef}
            className="absolute inset-0 size-full object-cover"
            muted
            playsInline
            preload={visivel ? "auto" : "none"}
            controls={semMovimento === true}
            poster={semMovimento ? clip.poster : undefined}
            aria-label={`${passo.title}: ${passo.text}`}
            onTimeUpdate={(e) => {
              const v = e.currentTarget;
              if (v.duration) setProgresso(v.currentTime / v.duration);
            }}
            onEnded={() => irPara(seguinte)}
          >
            <source src={clip.webm} type="video/webm" />
            <source src={clip.mp4} type="video/mp4" />
          </video>
        )}
        <BotaoPausa
          parado={parado}
          oQue="o vídeo"
          onClick={() => setParado(!parado)}
          className="absolute -bottom-px -left-px border border-line bg-white"
        />
      </div>

      <ol className="m-0 mt-4 grid list-none gap-y-2 p-0 md:mt-6 md:grid-cols-4 md:gap-x-10">
        {passos.map((p, i) => {
          const eAtivo = i === ativo;
          return (
            <li key={p.title}>
              <button
                type="button"
                aria-pressed={eAtivo}
                aria-controls="video-passos"
                onClick={() => {
                  irPara(i);
                  setParado(false);
                  // No telemóvel o vídeo pode estar acima do ecrã: traz-se de volta.
                  molduraRef.current?.scrollIntoView({ block: "nearest", behavior: semMovimento ? "auto" : "smooth" });
                }}
                className="block w-full cursor-pointer pb-3 text-left"
              >
                <span aria-hidden="true" className="mb-3 block h-[3px] w-full bg-line/60">
                  {eAtivo && (
                    <span
                      className="block h-full bg-gold transition-[width] duration-300 ease-linear motion-reduce:transition-none"
                      style={{ width: semMovimento ? "100%" : `${Math.max(2, progresso * 100)}%` }}
                    />
                  )}
                </span>
                <span className={`block ${t.termo}`}>{p.title}</span>
                <span className={`block ${t.texto}`}>{p.text}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

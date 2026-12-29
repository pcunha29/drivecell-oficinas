"use client";

/**
 * Os quatro passos: um vídeo em cima, os textos sempre à vista por baixo.
 * Avança sozinho no fim de cada vídeo; tocar num passo salta para ele.
 * Só toca enquanto se vê e carrega apenas a versão do ecrã em uso.
 */
import { useEffect, useRef, useState } from "react";
import { ligacao, par } from "./estilo";
import { useMedia } from "./usar-media";

type Clip = { mp4: string; webm: string; poster: string };
export type Passo = { title: string; text: string; desktop: Clip; mobile: Clip };

export function Passos({ passos }: { passos: Passo[] }) {
  const [ativo, setAtivo] = useState(0);
  const [perto, setPerto] = useState(false);
  const [visivel, setVisivel] = useState(false);
  // O vídeo seguinte carrega a meio do atual, para a passagem não piscar.
  const [meio, setMeio] = useState(false);
  // Escolha de quem lê; sem escolha, toca a não ser com "reduzir movimento".
  const [escolha, setEscolha] = useState<boolean | null>(null);
  const reduzir = useMedia("(prefers-reduced-motion: reduce)");
  const telemovel = useMedia("(max-width: 767px)");

  const caixaRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const aTocar = escolha ?? reduzir === false;
  const rotulo = aTocar ? "Parar" : reduzir && escolha === null ? "Ver o vídeo" : "Continuar";
  const seguinte = (ativo + 1) % passos.length;

  useEffect(() => {
    const el = caixaRef.current;
    if (!el) return;
    const aproxima = new IntersectionObserver(([e]) => e.isIntersecting && setPerto(true), { rootMargin: "600px" });
    const mostra = new IntersectionObserver(([e]) => setVisivel(e.isIntersecting), { threshold: 0.4 });
    aproxima.observe(el);
    mostra.observe(el);
    return () => {
      aproxima.disconnect();
      mostra.disconnect();
    };
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (visivel && aTocar) void v.play().catch(() => {});
    else v.pause();
  }, [visivel, aTocar, ativo, perto, telemovel]);

  const irPara = (i: number) => {
    if (i === ativo && videoRef.current) videoRef.current.currentTime = 0;
    setMeio(false);
    setAtivo(i);
  };

  return (
    <div>
      <div
        ref={caixaRef}
        className="relative aspect-[4/5] overflow-hidden rounded-[4px] border border-line bg-[#f8fafc] md:aspect-[1280/672]"
      >
        <picture>
          <source media="(max-width: 767px)" srcSet={passos[ativo].mobile.poster} />
          {/* O next/image não troca de ficheiro conforme o ecrã; estas imagens já vêm comprimidas. */}
          <img src={passos[ativo].desktop.poster} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
        </picture>
        {perto &&
          telemovel !== null &&
          passos.map((p, i) => {
            if (i !== ativo && !(meio && i === seguinte)) return null;
            const clip = telemovel ? p.mobile : p.desktop;
            return (
              <video
                key={`${i}-${telemovel}`}
                ref={i === ativo ? videoRef : undefined}
                className={`absolute inset-0 size-full object-cover ${i === ativo ? "" : "invisible"}`}
                muted
                playsInline
                preload="auto"
                aria-label={i === ativo ? `Vídeo do programa. ${p.title}: ${p.text}` : undefined}
                aria-hidden={i !== ativo}
                onTimeUpdate={(e) => {
                  const v = e.currentTarget;
                  if (i === ativo && !meio && v.currentTime > v.duration / 2) setMeio(true);
                }}
                onEnded={() => irPara(seguinte)}
              >
                <source src={clip.webm} type="video/webm" />
                <source src={clip.mp4} type="video/mp4" />
              </video>
            );
          })}
      </div>

      <button
        type="button"
        aria-label={rotulo.includes("vídeo") ? undefined : `${rotulo} o vídeo`}
        onClick={() => setEscolha(!aTocar)}
        className={`min-h-12 cursor-pointer text-[16px] text-ink-2 ${ligacao}`}
      >
        {rotulo}
      </button>

      <ol className="m-0 mt-4 flex list-none flex-col gap-2 p-0">
        {passos.map((p, i) => (
          <li key={p.title}>
            <button
              type="button"
              aria-current={i === ativo ? "step" : undefined}
              onClick={() => irPara(i)}
              className={`relative block w-full cursor-pointer py-2 text-left ${par}`}
            >
              {/* Barra na margem, como a marca de revisão de um documento. */}
              {i === ativo && <span aria-hidden="true" className="absolute inset-y-2 -left-3 w-[3px] bg-gold md:-left-4" />}
              <span className="block font-semibold text-ink">{p.title}</span>
              <span className="block text-pretty text-ink-2">{p.text}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

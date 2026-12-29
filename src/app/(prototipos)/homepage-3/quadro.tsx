"use client";

/**
 * Quadro de ordens animado: o cursor arrasta um cartão para "Entregue", a ordem fica paga
 * e o total do mês sobe. Repete. No telemóvel há duas colunas e um só arrasto.
 * Para fora do ecrã, no botão "Parar" e com "reduzir movimento".
 * Matrículas, trabalhos e valores são os da oficina de exemplo que aparece nos vídeos.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { ligacao } from "./estilo";

type Coluna = "espera" | "curso" | "entregue";
type Cartao = {
  id: string;
  matricula: string;
  trabalho: string;
  valor: string;
  coluna: Coluna;
  pago?: boolean;
  oculto?: boolean;
};

const INICIO: Cartao[] = [
  { id: "a", matricula: "BG-45-TR", trabalho: "Pastilhas e discos", valor: "238,50 €", coluna: "espera" },
  { id: "b", matricula: "56-CD-78", trabalho: "Pastilhas traseiras", valor: "107,00 €", coluna: "curso" },
  { id: "c", matricula: "90-EF-12", trabalho: "Discos dianteiros", valor: "194,50 €", coluna: "curso" },
  { id: "d", matricula: "44-MN-55", trabalho: "Revisão dos 60\u00A0000\u00A0km", valor: "145,50 €", coluna: "entregue", pago: true },
];

const COLUNAS: { coluna: Coluna; nome: string }[] = [
  { coluna: "espera", nome: "Em espera" },
  { coluna: "curso", nome: "Em curso" },
  { coluna: "entregue", nome: "Entregue" },
];

const TOTAL_INICIO = 3279.5;
const TOTAL_FIM = 3386.5;

const euros = (n: number) => {
  const [int, dec] = n.toFixed(2).split(".");
  return `${int.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0")},${dec}\u00A0€`;
};

type Pos = { x: number; y: number; w: number };
class Cancelado extends Error {}

function CartaoVista({ cartao, aMover }: { cartao: Cartao; aMover?: boolean }) {
  return (
    <div
      className={`flex h-[136px] flex-col rounded-[4px] bg-white p-3 text-[16px] leading-6 text-ink-2 outline-2 md:h-[128px] md:p-4 ${
        aMover ? "outline-gold" : "outline-transparent"
      }`}
    >
      <span className="text-[18px] font-semibold tabular-nums text-ink">{cartao.matricula}</span>
      <span>{cartao.trabalho}</span>
      <span className="mt-auto flex justify-between gap-2 tabular-nums text-ink">
        {cartao.valor}
        {cartao.coluna === "entregue" && cartao.pago && (
          <span className="animate-[hb-pop_300ms_ease-out] font-semibold text-[#1c6b3f]">PAGO</span>
        )}
      </span>
    </div>
  );
}

export function Quadro() {
  const [cartoes, setCartoes] = useState<Cartao[]>(INICIO);
  const [total, setTotal] = useState(TOTAL_INICIO);
  const [fantasma, setFantasma] = useState<{ cartao: Cartao; de: Pos; para: Pos; vai: boolean } | null>(null);
  const [cursor, setCursor] = useState({ x: 0, y: 0, visivel: false, premido: false });
  const [apagado, setApagado] = useState(false);
  const [parado, setParado] = useState(false);

  const foraDoEcra = useRef(false);
  const paradoRef = useRef(false);
  const quadroRef = useRef<HTMLDivElement>(null);
  const cartaoRefs = useRef<Record<string, HTMLDivElement | null>>({});
  // Cada execução tem uma geração; ao desmontar, a anterior para.
  const geracao = useRef(0);

  // O tempo não conta enquanto estiver em pausa.
  const espera = useCallback(async (ms: number) => {
    const g = geracao.current;
    let falta = ms;
    while (falta > 0) {
      const passo = Math.min(falta, 100);
      await new Promise((r) => setTimeout(r, passo));
      if (geracao.current !== g) throw new Cancelado();
      if (!foraDoEcra.current && !paradoRef.current) falta -= passo;
    }
  }, []);
  const fotograma = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

  const posDe = useCallback((id: string): Pos | null => {
    const el = cartaoRefs.current[id];
    const quadro = quadroRef.current;
    if (!el || !quadro) return null;
    const a = el.getBoundingClientRect();
    const b = quadro.getBoundingClientRect();
    return { x: a.left - b.left, y: a.top - b.top, w: a.width };
  }, []);

  const apontar = useCallback(
    async (id: string) => {
      const p = posDe(id);
      if (!p) return;
      setCursor((c) => ({ ...c, visivel: true, x: p.x + p.w * 0.6, y: p.y + 52 }));
      await espera(750);
    },
    [posDe, espera],
  );

  const arrastar = useCallback(
    async (id: string, coluna: Coluna) => {
      const de = posDe(id);
      if (!de) return;
      setCursor((c) => ({ ...c, premido: true }));
      await espera(180);
      // Põe o cartão, invisível, no topo da coluna de destino e mede onde fica.
      setCartoes((cs) => {
        const cartao = cs.find((c) => c.id === id)!;
        return [{ ...cartao, coluna, oculto: true }, ...cs.filter((c) => c.id !== id)];
      });
      await fotograma();
      await fotograma();
      const para = posDe(id);
      if (!para) return;
      const cartao = { ...INICIO.find((c) => c.id === id)!, coluna, pago: false };
      setFantasma({ cartao, de, para, vai: false });
      await fotograma();
      await fotograma();
      setFantasma((f) => (f ? { ...f, vai: true } : f));
      setCursor((c) => ({ ...c, x: para.x + para.w * 0.6, y: para.y + 52 }));
      await espera(900);
      setCartoes((cs) => cs.map((c) => (c.id === id ? { ...c, oculto: false } : c)));
      setFantasma(null);
      setCursor((c) => ({ ...c, premido: false }));
      await espera(250);
    },
    [posDe, espera],
  );

  const somar = useCallback(async (de: number, ate: number, ms: number) => {
    const inicio = performance.now();
    const g = geracao.current;
    while (geracao.current === g) {
      const t = Math.min(1, (performance.now() - inicio) / ms);
      setTotal(de + (ate - de) * (1 - Math.pow(1 - t, 3)));
      if (t >= 1) break;
      await fotograma();
    }
  }, []);

  useEffect(() => {
    geracao.current++;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let comecou = false;
    const correr = async () => {
      try {
        for (;;) {
          await espera(1600);
          await apontar("b");
          await arrastar("b", "entregue");
          await espera(350);
          setCartoes((cs) => cs.map((c) => (c.id === "b" ? { ...c, pago: true } : c)));
          await somar(TOTAL_INICIO, TOTAL_FIM, 900);
          await espera(1200);
          if (!window.matchMedia("(max-width: 767px)").matches) {
            await apontar("a");
            await arrastar("a", "curso");
          }
          setCursor((c) => ({ ...c, visivel: false }));
          await espera(3200);
          setApagado(true);
          await espera(350);
          setCartoes(INICIO);
          setTotal(TOTAL_INICIO);
          await fotograma();
          setApagado(false);
        }
      } catch (e) {
        if (!(e instanceof Cancelado)) throw e;
      }
    };

    const io = new IntersectionObserver(([entrada]) => {
      foraDoEcra.current = !entrada.isIntersecting;
      if (entrada.isIntersecting && !comecou) {
        comecou = true;
        void correr();
      }
    });
    if (quadroRef.current) io.observe(quadroRef.current);
    return () => {
      // Intencional: invalida a geração atual para parar a animação em curso.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      geracao.current++;
      io.disconnect();
    };
  }, [apontar, arrastar, espera, somar]);

  return (
    <div data-quadro className="rounded-[4px] bg-paper p-3 pb-2 md:p-6 md:pb-4">
      <p className="sr-only">
        Quadro de exemplo: uma ordem passa de “Em curso” para “Entregue”, fica paga e soma ao total do mês.
      </p>
      <div
        ref={quadroRef}
        aria-hidden="true"
        className={`relative grid grid-cols-2 gap-2 transition-opacity duration-300 md:grid-cols-3 md:gap-4 ${
          apagado ? "opacity-0" : "opacity-100"
        }`}
      >
        {COLUNAS.map(({ coluna, nome }) => (
          <div
            key={coluna}
            className={`flex min-h-[316px] flex-col gap-2 md:min-h-[312px] ${coluna === "espera" ? "max-md:hidden" : ""}`}
          >
            <span className="h-7 text-[16px] leading-6 text-ink-2 md:h-8">{nome}</span>
            {cartoes
              .filter((c) => c.coluna === coluna)
              .map((cartao) => (
                <div
                  key={cartao.id}
                  ref={(el) => {
                    cartaoRefs.current[cartao.id] = el;
                  }}
                  className={cartao.oculto ? "opacity-0" : "opacity-100"}
                >
                  <CartaoVista cartao={cartao} />
                </div>
              ))}
          </div>
        ))}

        {fantasma && (
          <div
            className="pointer-events-none absolute z-10 transition-transform duration-[850ms] ease-[cubic-bezier(0.65,0,0.35,1)]"
            style={{
              left: fantasma.de.x,
              top: fantasma.de.y,
              width: fantasma.de.w,
              transform: fantasma.vai
                ? `translate(${fantasma.para.x - fantasma.de.x}px, ${fantasma.para.y - fantasma.de.y}px)`
                : "translate(0, 0)",
            }}
          >
            <CartaoVista cartao={fantasma.cartao} aMover />
          </div>
        )}

        <div
          className="pointer-events-none absolute z-20 transition-[left,top,opacity] duration-700 ease-[cubic-bezier(0.65,0,0.35,1)]"
          style={{
            left: cursor.x,
            top: cursor.y,
            opacity: cursor.visivel ? 1 : 0,
            transitionDuration: fantasma?.vai ? "850ms" : undefined,
          }}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" className={`transition-transform duration-150 ${cursor.premido ? "scale-90" : "scale-100"}`}>
            <path d="M4 2l15 11-6.5 1.2L9 21z" fill="#0d2c4a" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between gap-4 md:mt-4">
        <div aria-hidden="true" className="flex flex-wrap items-baseline gap-x-4 text-ink">
          <span className="text-[16px] leading-6 text-ink-2">Faturado este mês</span>
          <span className="text-[22px] font-semibold leading-8 tabular-nums md:text-[24px]">{euros(total)}</span>
        </div>
        <button
          type="button"
          aria-label={parado ? "Continuar a animação do quadro" : "Parar a animação do quadro"}
          onClick={() => {
            paradoRef.current = !parado;
            setParado(!parado);
          }}
          className={`min-h-12 cursor-pointer text-[16px] text-ink-2 motion-reduce:hidden ${ligacao}`}
        >
          {parado ? "Continuar" : "Parar"}
        </button>
      </div>
    </div>
  );
}

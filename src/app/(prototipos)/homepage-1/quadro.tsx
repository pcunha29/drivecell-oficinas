"use client";

/**
 * Quadro de ordens animado: o cursor arrasta um cartão para "Entregue", a ordem fica
 * paga e o total sobe; no computador, outro cartão entra em curso. Repete.
 * Os cartões entram sempre no fim da coluna, para nada saltar.
 * Com "reduzir movimento" fica parado no estado inicial.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { BotaoParar } from "./botao-parar";

type Col = "espera" | "curso" | "entregue";
type Cartao = {
  id: string;
  matricula: string;
  trabalho: string;
  valor: string;
  col: Col;
  pago?: boolean;
  escondido?: boolean;
};

const INICIO: Cartao[] = [
  { id: "a", matricula: "AU-38-PX", trabalho: "Pastilhas e discos", valor: "244,00 €", col: "espera" },
  { id: "b", matricula: "77-XZ-04", trabalho: "Revisão geral", valor: "186,50 €", col: "curso" },
  { id: "c", matricula: "56-CD-78", trabalho: "Embraiagem", valor: "330,00 €", col: "curso" },
  { id: "d", matricula: "34-GH-56", trabalho: "Troca de óleo", valor: "89,00 €", col: "entregue", pago: true },
];

const COLUNAS: { col: Col; nome: string }[] = [
  { col: "espera", nome: "Em espera" },
  { col: "curso", nome: "Em curso" },
  { col: "entregue", nome: "Entregue" },
];

const TOTAL_INICIO = 4280;
const TOTAL_FIM = 4610;

const euros = (n: number) => {
  const [int, dec] = n.toFixed(2).split(".");
  return `${int.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0")},${dec}\u00A0€`;
};

type Rect = { x: number; y: number; w: number };
class Cancelado extends Error {}

function CartaoVista({ cartao, aMexer }: { cartao: Cartao; aMexer?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-[4px] border-2 bg-white px-3 py-2.5 md:px-4 md:py-3",
        aMexer ? "border-gold" : "border-white",
      )}
    >
      <div className="text-[16px] leading-6 font-medium text-ink md:text-[18px]">{cartao.matricula}</div>
      <div className="text-[14px] leading-6 text-ink-2 md:text-[16px]">{cartao.trabalho}</div>
      <div className="mt-1 flex min-h-6 items-center justify-between gap-1 text-[14px] leading-6 text-ink tabular-nums md:text-[16px]">
        {cartao.valor}
        {cartao.pago && (
          <span className="rounded-[3px] bg-paid px-1.5 text-[14px] leading-[22px] font-medium text-ink">PAGO</span>
        )}
      </div>
    </div>
  );
}

export function Quadro({ className }: { className?: string }) {
  const [cartoes, setCartoes] = useState<Cartao[]>(INICIO);
  const [total, setTotal] = useState(TOTAL_INICIO);
  const [fantasma, setFantasma] = useState<{ cartao: Cartao; de: Rect; para: Rect; vai: boolean } | null>(null);
  const [cursor, setCursor] = useState({ x: 0, y: 0, visivel: false, premido: false });
  const [aSair, setASair] = useState(false);
  const [parado, setParado] = useState(false);
  // Pausa fora do ecrã (poupa bateria) ou pedida no botão.
  const fora = useRef(false);
  const paradoRef = useRef(false);

  const quadroRef = useRef<HTMLDivElement>(null);
  const cartaoRefs = useRef<Record<string, HTMLDivElement | null>>({});
  // Cada execução tem uma geração; ao desmontar, as antigas param.
  const geracao = useRef(0);

  const espera = useCallback(async (ms: number) => {
    const g = geracao.current;
    let falta = ms;
    while (falta > 0) {
      const passo = Math.min(falta, 100);
      await new Promise((r) => setTimeout(r, passo));
      if (geracao.current !== g) throw new Cancelado();
      if (!fora.current && !paradoRef.current) falta -= passo;
    }
  }, []);
  const imagem = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

  const medida = useCallback((id: string): Rect | null => {
    const el = cartaoRefs.current[id];
    const quadro = quadroRef.current;
    if (!el || !quadro) return null;
    const a = el.getBoundingClientRect();
    const b = quadro.getBoundingClientRect();
    // Coluna escondida no telemóvel: não há nada para arrastar.
    return a.width ? { x: a.left - b.left, y: a.top - b.top, w: a.width } : null;
  }, []);

  const apontar = useCallback(
    async (id: string) => {
      const r = medida(id);
      if (!r) return false;
      setCursor((c) => ({ ...c, visivel: true, x: r.x + r.w * 0.6, y: r.y + 40 }));
      await espera(800);
      return true;
    },
    [medida, espera],
  );

  const arrastar = useCallback(
    async (id: string, col: Col) => {
      const de = medida(id);
      if (!de) return;
      setCursor((c) => ({ ...c, premido: true }));
      await espera(180);
      // Põe o cartão (invisível) no fim da coluna de destino e mede onde fica.
      setCartoes((cs) => {
        const cartao = cs.find((c) => c.id === id)!;
        return [...cs.filter((c) => c.id !== id), { ...cartao, col, escondido: true }];
      });
      await imagem();
      await imagem();
      const para = medida(id);
      if (!para) return;
      const cartao = { ...INICIO.find((c) => c.id === id)!, col };
      setFantasma({ cartao, de, para, vai: false });
      await imagem();
      await imagem();
      setFantasma((f) => (f ? { ...f, vai: true } : f));
      setCursor((c) => ({ ...c, x: para.x + para.w * 0.6, y: para.y + 40 }));
      await espera(1100);
      setCartoes((cs) => cs.map((c) => (c.id === id ? { ...c, escondido: false } : c)));
      setFantasma(null);
      setCursor((c) => ({ ...c, premido: false }));
      await espera(250);
    },
    [medida, espera],
  );

  const contar = useCallback(async (de: number, para: number, ms: number) => {
    const inicio = performance.now();
    const g = geracao.current;
    while (geracao.current === g) {
      const t = Math.min(1, (performance.now() - inicio) / ms);
      setTotal(de + (para - de) * (1 - Math.pow(1 - t, 3)));
      if (t >= 1) break;
      await imagem();
    }
  }, []);

  useEffect(() => {
    const minha = ++geracao.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const correr = async () => {
      try {
        for (;;) {
          await espera(1600);
          if (await apontar("c")) {
            await arrastar("c", "entregue");
            await espera(350);
            setCartoes((cs) => cs.map((c) => (c.id === "c" ? { ...c, pago: true } : c)));
            await contar(TOTAL_INICIO, TOTAL_FIM, 900);
            await espera(1200);
          }
          if (await apontar("a")) await arrastar("a", "curso");
          setCursor((c) => ({ ...c, visivel: false }));
          await espera(3200);
          setASair(true);
          await espera(350);
          setCartoes(INICIO);
          setTotal(TOTAL_INICIO);
          await imagem();
          setASair(false);
          if (geracao.current !== minha) throw new Cancelado();
        }
      } catch (e) {
        if (!(e instanceof Cancelado)) throw e;
      }
    };

    let comecou = false;
    const io = new IntersectionObserver(([entrada]) => {
      fora.current = !entrada.isIntersecting;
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
  }, [apontar, arrastar, contar, espera]);

  const colunas = "grid grid-cols-2 gap-x-3 md:grid-cols-3 md:gap-x-5";

  return (
    <div data-quadro className={cn("rounded-[8px] bg-paper px-3 pt-4 pb-2 md:px-5 md:pt-5 md:pb-3", className)}>
      <div
        ref={quadroRef}
        aria-hidden="true"
        className={cn(colunas, "relative items-start transition-opacity duration-300", aSair ? "opacity-0" : "opacity-100")}
      >
        {COLUNAS.map(({ col, nome }) => (
          <div key={col} className={cn("flex min-h-[222px] flex-col gap-2.5 md:min-h-[238px]", col === "espera" && "max-md:hidden")}>
            <div className="text-[16px] leading-6 text-ink-2">{nome}</div>
            {cartoes
              .filter((c) => c.col === col)
              .map((c) => (
                <div
                  key={c.id}
                  ref={(el) => {
                    cartaoRefs.current[c.id] = el;
                  }}
                  className={c.escondido ? "opacity-0" : undefined}
                >
                  <CartaoVista cartao={c} />
                </div>
              ))}
          </div>
        ))}

        {fantasma && (
          <div
            className="pointer-events-none absolute z-10 transition-transform duration-[1000ms] ease-[cubic-bezier(0.65,0,0.35,1)]"
            style={{
              left: fantasma.de.x,
              top: fantasma.de.y,
              width: fantasma.de.w,
              transform: fantasma.vai
                ? `translate(${fantasma.para.x - fantasma.de.x}px, ${fantasma.para.y - fantasma.de.y}px)`
                : "translate(0, 0)",
            }}
          >
            <CartaoVista cartao={fantasma.cartao} aMexer />
          </div>
        )}

        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          className="pointer-events-none absolute top-0 left-0 z-20 ease-[cubic-bezier(0.65,0,0.35,1)]"
          style={{
            transform: `translate(${cursor.x}px, ${cursor.y}px) scale(${cursor.premido ? 0.88 : 1})`,
            opacity: cursor.visivel ? 1 : 0,
            transitionProperty: "transform, opacity",
            transitionDuration: fantasma?.vai ? "1000ms" : "700ms",
          }}
        >
          <path d="M4 2l15 11-6.5 1.2L9 21z" fill="#0D2C4A" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      </div>

      <div className={cn(colunas, "items-center pt-2")}>
        <BotaoParar
          parado={parado}
          alvo="a animação do quadro"
          onClick={() => {
            paradoRef.current = !parado;
            setParado(!parado);
          }}
          className="justify-self-start"
        />
        <div aria-hidden="true" className="col-start-2 md:col-start-3">
          <div className="text-[14px] leading-5 text-ink-2 md:text-[16px] md:leading-6">Faturado este mês</div>
          <div className="text-[20px] leading-7 font-medium whitespace-nowrap text-ink tabular-nums md:text-[24px]">
            {euros(total)}
          </div>
        </div>
      </div>
    </div>
  );
}

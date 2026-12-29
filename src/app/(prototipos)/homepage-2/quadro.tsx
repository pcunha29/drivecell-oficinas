"use client";

/**
 * Quadro de ordens animado: o cursor arrasta uma ordem para "Entregue", ela fica paga e o
 * total sobe; depois outra passa de "Em espera" para "Em curso". Repete.
 * Os cartões entram sempre no fundo da coluna, para nenhum outro saltar de sítio.
 * No telemóvel só há duas colunas e um arrasto. Com "reduzir movimento" fica parado.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { BotaoPausa } from "./botao-pausa";

type Coluna = "espera" | "curso" | "entregue";

type Ordem = {
  id: string;
  matricula: string;
  trabalho: string;
  valor: string;
  coluna: Coluna;
  paga?: boolean;
  invisivel?: boolean;
};

const INICIO: Ordem[] = [
  { id: "a", matricula: "AB-12-CD", trabalho: "Pastilhas e discos", valor: "244 €", coluna: "espera" },
  { id: "b", matricula: "77-XZ-04", trabalho: "Revisão geral", valor: "185 €", coluna: "curso" },
  { id: "c", matricula: "56-CD-78", trabalho: "Embraiagem", valor: "330 €", coluna: "curso" },
  { id: "d", matricula: "34-GH-56", trabalho: "Mudança de óleo", valor: "96 €", coluna: "entregue", paga: true },
];

const COLUNAS: { coluna: Coluna; nome: string }[] = [
  { coluna: "espera", nome: "Em espera" },
  { coluna: "curso", nome: "Em curso" },
  { coluna: "entregue", nome: "Entregue" },
];

const TOTAL_ANTES = 4280;
const TOTAL_DEPOIS = 4610;

const euros = (n: number) => `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0")}\u00A0€`;

const noTelemovel = () => window.matchMedia("(max-width: 767px)").matches;
const fotograma = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

type Caixa = { x: number; y: number; w: number };

class Cancelado extends Error {}

function Cartao({ ordem, emMovimento }: { ordem: Ordem; emMovimento?: boolean }) {
  return (
    <div
      className={`rounded-[4px] bg-white px-3 py-2.5 leading-[1.4] md:px-5 md:py-3.5 ${
        emMovimento ? "outline-2 outline-gold" : ""
      }`}
    >
      <div className="text-[16px] font-semibold text-ink md:text-[24px] md:leading-[1.3]">{ordem.matricula}</div>
      <div className="whitespace-nowrap text-[14px] text-ink-2 md:text-[18px]">{ordem.trabalho}</div>
      <div className="mt-1 flex items-center justify-between text-[14px] text-ink-2 md:text-[18px]">
        <span>{ordem.valor}</span>
        {ordem.paga && (
          <span className="animate-[hb-pop_300ms_ease-out] rounded-[3px] bg-paid px-1.5 text-[14px] font-semibold leading-[20px] text-ink motion-reduce:animate-none md:px-2 md:text-[16px] md:leading-[24px]">
            PAGO
          </span>
        )}
      </div>
    </div>
  );
}

export function Quadro({ className = "" }: { className?: string }) {
  const [ordens, setOrdens] = useState<Ordem[]>(INICIO);
  const [total, setTotal] = useState(TOTAL_ANTES);
  const [fantasma, setFantasma] = useState<{ ordem: Ordem; de: Caixa; para: Caixa; vai: boolean } | null>(null);
  const [cursor, setCursor] = useState({ x: 0, y: 0, visivel: false, carregado: false });
  const [apagado, setApagado] = useState(false);
  const [parado, setParado] = useState(false);

  // Parado por estar fora do ecrã ou porque a pessoa carregou no botão.
  const foraDoEcra = useRef(false);
  const paradoRef = useRef(false);

  const areaRef = useRef<HTMLDivElement>(null);
  const cartaoRefs = useRef<Record<string, HTMLDivElement | null>>({});
  // Cada execução tem uma geração; ao reiniciar ou desmontar, as antigas param.
  const geracao = useRef(0);

  // Espera `ms` de animação: o tempo não conta enquanto estiver parado.
  const esperar = useCallback(async (ms: number) => {
    const g = geracao.current;
    let falta = ms;
    while (falta > 0) {
      const passo = Math.min(falta, 100);
      await new Promise((r) => setTimeout(r, passo));
      if (geracao.current !== g) throw new Cancelado();
      if (!foraDoEcra.current && !paradoRef.current) falta -= passo;
    }
  }, []);

  const caixaDe = useCallback((id: string): Caixa | null => {
    const el = cartaoRefs.current[id];
    const area = areaRef.current;
    if (!el || !area) return null;
    const a = el.getBoundingClientRect();
    const b = area.getBoundingClientRect();
    return a.width ? { x: a.left - b.left, y: a.top - b.top, w: a.width } : null;
  }, []);

  const apontar = useCallback(
    async (id: string) => {
      const c = caixaDe(id);
      if (!c) return;
      setCursor((k) => ({ ...k, visivel: true, x: c.x + c.w * 0.62, y: c.y + 18 }));
      await esperar(750);
    },
    [caixaDe, esperar],
  );

  const arrastar = useCallback(
    async (id: string, coluna: Coluna) => {
      const de = caixaDe(id);
      if (!de) return;
      setCursor((k) => ({ ...k, carregado: true }));
      await esperar(180);
      // Põe o cartão, invisível, no fundo da coluna de destino e mede onde fica.
      setOrdens((os) => {
        const ordem = os.find((o) => o.id === id)!;
        return [...os.filter((o) => o.id !== id), { ...ordem, coluna, invisivel: true }];
      });
      await fotograma();
      await fotograma();
      const para = caixaDe(id);
      if (!para) return;
      const ordem = { ...INICIO.find((o) => o.id === id)!, coluna };
      setFantasma({ ordem, de, para, vai: false });
      await fotograma();
      await fotograma();
      setFantasma((f) => (f ? { ...f, vai: true } : f));
      setCursor((k) => ({ ...k, x: para.x + para.w * 0.62, y: para.y + 18 }));
      await esperar(900);
      setOrdens((os) => os.map((o) => (o.id === id ? { ...o, invisivel: false } : o)));
      setFantasma(null);
      setCursor((k) => ({ ...k, carregado: false }));
      await esperar(250);
    },
    [caixaDe, esperar],
  );

  const subirTotal = useCallback(async () => {
    const g = geracao.current;
    const inicio = performance.now();
    while (geracao.current === g) {
      const p = Math.min(1, (performance.now() - inicio) / 900);
      setTotal(TOTAL_ANTES + (TOTAL_DEPOIS - TOTAL_ANTES) * (1 - Math.pow(1 - p, 3)));
      if (p >= 1) break;
      await fotograma();
    }
  }, []);

  useEffect(() => {
    const minha = ++geracao.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let comecou = false;
    const correr = async () => {
      try {
        while (geracao.current === minha) {
          await esperar(1600);
          await apontar("c");
          await arrastar("c", "entregue");
          await esperar(350);
          setOrdens((os) => os.map((o) => (o.id === "c" ? { ...o, paga: true } : o)));
          await subirTotal();
          await esperar(1100);
          if (!noTelemovel()) {
            await apontar("a");
            await arrastar("a", "curso");
          }
          setCursor((k) => ({ ...k, visivel: false }));
          await esperar(3200);
          setApagado(true);
          await esperar(400);
          setOrdens(INICIO);
          setTotal(TOTAL_ANTES);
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
    if (areaRef.current) io.observe(areaRef.current);
    return () => {
      // Intencional: invalida a geração atual para parar a animação em curso.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      geracao.current++;
      io.disconnect();
    };
  }, [apontar, arrastar, esperar, subirTotal]);

  const colunas = "grid grid-cols-2 gap-x-2 md:grid-cols-3 md:gap-x-4";
  const desvanece = `transition-opacity duration-300 ${apagado ? "opacity-0" : "opacity-100"}`;

  return (
    <div data-quadro className={`rounded-[8px] bg-paper p-3 md:px-6 md:pb-5 md:pt-4 ${className}`}>
      <div
        ref={areaRef}
        role="img"
        aria-label="Exemplo do quadro de ordens: uma reparação passa de Em curso para Entregue, fica paga e o total do mês sobe."
        className={`relative ${colunas}`}
      >
        {COLUNAS.map(({ coluna, nome }) => (
          <div key={coluna} className={coluna === "espera" ? "max-md:hidden" : ""}>
            <div className="mb-1.5 text-[14px] font-semibold leading-[1.4] text-ink md:text-[18px]">{nome}</div>
            {/* Altura de dois cartões, para o quadro nunca mudar de tamanho. */}
            <div className={`flex min-h-[168px] flex-col gap-2 md:min-h-[260px] md:gap-3 ${desvanece}`}>
              {ordens
                .filter((o) => o.coluna === coluna)
                .map((o) => (
                  <div
                    key={o.id}
                    ref={(el) => {
                      cartaoRefs.current[o.id] = el;
                    }}
                    className={o.invisivel ? "opacity-0" : ""}
                  >
                    <Cartao ordem={o} />
                  </div>
                ))}
            </div>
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
            <Cartao ordem={fantasma.ordem} emMovimento />
          </div>
        )}

        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          className="pointer-events-none absolute z-20 transition-[left,top,opacity] duration-700 ease-[cubic-bezier(0.65,0,0.35,1)]"
          style={{
            left: cursor.x,
            top: cursor.y,
            opacity: cursor.visivel ? 1 : 0,
            transitionDuration: fantasma?.vai ? "850ms" : undefined,
          }}
        >
          <path d="M4 2l15 11-6.5 1.2L9 21z" fill="#0d2c4a" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      </div>

      <div className={`mt-2 items-end md:mt-4 ${colunas}`}>
        <BotaoPausa
          parado={parado}
          oQue="a animação"
          onClick={() => {
            paradoRef.current = !parado;
            setParado(!parado);
          }}
          className="-mb-[11px] -ml-[7px] justify-self-start md:col-span-2 md:-mb-1 md:ml-px"
        />
        {/* O total fica por baixo da coluna "Entregue", como a soma de uma conta. */}
        <div aria-hidden="true" className="col-start-2 px-3 md:col-start-3 md:px-5">
          <div className="text-[14px] leading-[1.4] text-ink-2 md:text-[18px]">Faturado este mês</div>
          <div
            className={`text-[20px] font-semibold leading-[1.3] tabular-nums text-ink md:text-[32px] md:leading-[1.2] ${desvanece}`}
          >
            {euros(total)}
          </div>
        </div>
      </div>
    </div>
  );
}

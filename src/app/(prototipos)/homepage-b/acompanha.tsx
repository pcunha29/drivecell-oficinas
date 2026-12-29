"use client";

/**
 * A história do Golf, com a ficha do carro sempre ao lado (no telemóvel, numa barra em cima).
 * A ficha preenche-se à medida que se lê. O scroll é o normal: nada fica preso.
 */
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { anterior, carro, custos, mes, momentos } from "../_comum/historia";
import { Matricula } from "../_comum/matricula";
import { h3, metades, pequeno, texto } from "./estilos";

const ESTADOS = ["Ao telefone", "Marcado", "Em curso", "Concluído", "Pago"];

/** Cada linha da ficha e o momento em que se preenche. */
const FICHA = [
  { nome: "Cliente", valor: carro.dono, em: 0 },
  { nome: "Entrada", valor: "Quinta, 9:00", em: 1 },
  { nome: "Trabalho", valor: carro.trabalho, em: 2 },
  { nome: "Total", valor: carro.total, em: 2 },
  { nome: "Pronto", valor: "Quinta, 15:30", em: 3 },
  { nome: "Pago", valor: "Quinta, 18:10", em: 4 },
];

const FACTOS: Partial<Record<string, [string, string]>> = {
  telefonema: ["Última vez cá", `${anterior.trabalho}, ${anterior.data}`],
  marcacao: ["Entrada", "Quinta, 5 de novembro, às 9:00"],
  ordem: [carro.total, `margem de ${custos.margem} (${custos.percentagem})`],
  pagamento: [`${mes.depois} em ${mes.nome}`, `já com os ${carro.total} do Golf`],
};

export function Acompanha() {
  const [ativo, setAtivo] = useState(0);
  const lista = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const passos = [...(lista.current?.children ?? [])];
    const ver = new IntersectionObserver(
      (entradas) => entradas.forEach((e) => e.isIntersecting && setAtivo(passos.indexOf(e.target))),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    passos.forEach((p) => ver.observe(p));
    return () => ver.disconnect();
  }, []);

  return (
    <div className={cn("lg:grid", metades)}>
      {/* Telemóvel: matrícula e estado, por baixo do cabeçalho. */}
      <div aria-hidden="true" className="sticky top-16 z-20 -mx-5 flex h-16 items-center justify-between bg-gold-tint px-5 text-night md:-mx-8 md:px-8 lg:hidden">
        <Matricula valor={carro.matricula} className="text-[26px]" />
        <span className="text-[18px] font-semibold">{ESTADOS[ativo]}</span>
      </div>

      {/* Computador: a ficha inteira. */}
      <div aria-hidden="true" className="max-lg:hidden">
        <div className="sticky top-12 max-w-[440px] bg-gold-tint p-7 text-night">
          <div className="@container">
            <Matricula valor={carro.matricula} className="flex w-full text-[18.4cqw]" />
          </div>
          <p className="m-0 mt-4 text-[18px]">{carro.modelo}</p>
          <dl className={cn(pequeno, "m-0 mt-5")}>
            {FICHA.map((l) => (
              <div key={l.nome} className="grid min-h-13 grid-cols-[92px_1fr] items-center gap-3 border-t border-night/25 py-2">
                <dt>{l.nome}</dt>
                <dd className={cn("m-0 font-semibold transition-opacity duration-300 motion-reduce:transition-none", l.em <= ativo ? "opacity-100" : "opacity-0")}>
                  {l.valor}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <ol ref={lista} className="m-0 list-none p-0">
        {momentos.map((m, i) => {
          const [dia, hora] = m.quando.split(", ");
          const facto = FACTOS[m.id];
          return (
            <li key={m.id} className={cn("py-10 lg:flex lg:min-h-[400px] lg:flex-col lg:justify-center lg:py-12", i > 0 && "border-t border-night/20")}>
              <p className="m-0 text-[32px] leading-none font-semibold tracking-[-0.018em] text-accent tabular-nums md:text-[44px]">
                {hora} <span className="text-[18px] font-normal tracking-normal text-ink-2">{dia}</span>
              </p>
              <h3 className={cn(h3, "mt-5")}>{m.curto}</h3>
              <p className={cn(texto, "mt-2 max-w-[32em]")}>{m.texto}</p>
              {facto && (
                <p className={cn(pequeno, "m-0 mt-5 text-ink-2")}>
                  <span className="block text-[18px] font-semibold text-night">{facto[0]}</span>
                  {facto[1]}
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

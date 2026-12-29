/** Pedaços da app, um por momento. Mostram só o que conta naquela altura. */
import { cn } from "@/lib/utils";
import { anterior, carro, custos, linhas, mes, porCobrar, quadro, semana } from "../_comum/historia";
import { linha, pequeno } from "./estilos";

const forte = "font-semibold text-night";

function Telefonema() {
  return (
    <div>
      <div className="flex min-h-14 items-center gap-3 border-2 border-night px-4 text-[22px] font-semibold text-night">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="M15.5 15.5L21 21" />
        </svg>
        {carro.matricula}
      </div>
      <dl className={cn(pequeno, "m-0 text-ink-2")}>
        {[
          ["Viatura", carro.modelo],
          ["Cliente", carro.dono],
          ["Telefone", carro.telefone],
          ["Última vez", `${anterior.trabalho}, ${anterior.data}`],
        ].map(([k, v]) => (
          <div key={k} className={cn("grid grid-cols-[104px_1fr] gap-4 border-b py-3 last:border-b-0", linha)}>
            <dt>{k}</dt>
            <dd className={cn("m-0", forte)}>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Marcacao() {
  return (
    <ol className={cn("m-0 grid list-none grid-cols-1 p-0 sm:grid-cols-6 sm:border-t sm:border-l", linha)}>
      {semana.map((d) => {
        const quinta = d.n === 5;
        return (
          <li
            key={d.dia}
            className={cn("sm:min-h-52 sm:border-r sm:border-b", linha, !quinta && "max-sm:hidden")}
          >
            <p className={cn(pequeno, "m-0 py-1 sm:px-2.5 sm:py-2", quinta ? forte : "text-ink-muted")}>
              <span className="sm:hidden">Quinta, </span>
              <span className="max-sm:hidden">{d.dia} </span>
              {d.n}
              <span className="sm:hidden"> de novembro</span>
            </p>
            {d.eventos.map((e) => (
              <p
                key={e.nome + e.hora}
                className={cn(
                  "m-0 text-[15px] leading-[1.35] max-sm:mt-2 max-sm:flex max-sm:gap-4 max-sm:px-3 max-sm:py-3 max-sm:text-[16px] sm:px-2.5 sm:py-2",
                  e.golf ? "bg-accent-soft font-semibold text-night" : "text-ink-2 max-sm:bg-night/5",
                )}
              >
                <span className="block tabular-nums">{e.hora}</span>
                <span className="block">{e.nome}</span>
              </p>
            ))}
          </li>
        );
      })}
    </ol>
  );
}

function Ordem() {
  return (
    <div className={cn(pequeno, "text-ink-2")}>
      <table className="w-full border-collapse text-left tabular-nums">
        <caption className="sr-only">Peças e mão de obra da ordem do Golf</caption>
        <thead>
          <tr className="border-b-2 border-night">
            <th className="py-2.5 font-normal">Descrição</th>
            <th className="py-2.5 text-right font-normal">Qtd.</th>
            <th className="py-2.5 text-right font-normal max-sm:hidden">Preço</th>
            <th className="py-2.5 text-right font-normal">Total</th>
          </tr>
        </thead>
        <tbody>
          {linhas.map((l) => (
            <tr key={l.nome} className={cn("border-b", linha)}>
              <td className={cn("py-3", forte)}>{l.nome}</td>
              <td className="py-3 text-right">{l.qtd}</td>
              <td className="py-3 text-right max-sm:hidden">{l.preco}</td>
              <td className="py-3 text-right">{l.total}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex items-baseline justify-between gap-4 pt-4 text-night">
        <span className="font-semibold">Total da ordem</span>
        <span className="text-[30px] leading-none font-semibold tabular-nums md:text-[40px]">{carro.total}</span>
      </div>
      <p className="m-0 mt-3 text-right">
        Custo {custos.custo}, margem {custos.margem} ({custos.percentagem})
      </p>
    </div>
  );
}

function Quadro() {
  return (
    <ol className="m-0 grid list-none grid-cols-1 gap-x-4 gap-y-6 p-0 sm:grid-cols-4">
      {quadro.map((c) => {
        const aqui = c.estado === "Concluída";
        return (
          <li key={c.estado} className={cn(!aqui && c.estado !== "Em curso" && "max-sm:hidden")}>
            <p className={cn(pequeno, "m-0 border-b-2 pb-2", aqui ? "border-night font-semibold text-night" : "border-night/20 text-ink-muted")}>
              {c.estado}
            </p>
            {aqui && (
              <div className="mt-3 bg-accent-soft p-3 text-[15px] leading-[1.4] text-night">
                <p className="m-0 text-[16px] font-semibold">{carro.matricula}</p>
                <p className="m-0">{carro.trabalho}</p>
                <p className="m-0 mt-2 font-semibold tabular-nums">{carro.total}</p>
              </div>
            )}
            {c.cartoes.map((k) => (
              <div key={k.matricula} className="mt-3 bg-night/5 p-3 text-[15px] leading-[1.4] text-ink-2">
                <p className="m-0 text-[16px] font-semibold">{k.matricula}</p>
                <p className="m-0">{k.trabalho}</p>
                <p className="m-0 mt-2 tabular-nums">{k.valor}</p>
              </div>
            ))}
          </li>
        );
      })}
    </ol>
  );
}

function Pagamento() {
  return (
    <div className={cn(pequeno, "text-ink-2")}>
      {[
        { matricula: carro.matricula, nome: carro.dono, valor: carro.total, estado: "Pago", pago: true },
        { matricula: porCobrar.matricula, nome: porCobrar.nome, valor: porCobrar.valor, estado: "Por pagar", pago: false },
      ].map((o) => (
        <div key={o.matricula} className={cn("grid grid-cols-[1fr_auto] items-center gap-x-4 border-b py-3.5 first:border-t-2 first:border-t-night sm:grid-cols-[1fr_auto_120px]", linha)}>
          <div>
            <p className={cn("m-0", forte)}>{o.matricula}</p>
            <p className="m-0">{o.nome}</p>
          </div>
          <p className={cn("m-0 text-right tabular-nums", forte)}>{o.valor}</p>
          <p className="m-0 max-sm:col-span-2 max-sm:mt-2 sm:text-right">
            <span className={cn("inline-block px-2.5 py-1", o.pago ? "bg-accent-soft font-semibold text-night" : "border border-night/40 text-ink-2")}>{o.estado}</span>
          </p>
        </div>
      ))}
      <div className="flex items-baseline justify-between gap-4 pt-4 text-night">
        <span className="font-semibold">Total de {mes.nome}</span>
        <span className="text-[30px] leading-none font-semibold tabular-nums md:text-[40px]">{mes.depois}</span>
      </div>
    </div>
  );
}

export const pedacos: Record<string, () => React.JSX.Element> = {
  telefonema: Telefonema,
  marcacao: Marcacao,
  ordem: Ordem,
  quadro: Quadro,
  pagamento: Pagamento,
};

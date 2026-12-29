"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import {
  registerInterestAction,
  type InterestState,
} from "@/app/em-construcao/actions";
import { trackInterestSignup } from "@/lib/analytics/events";
import { cn } from "@/lib/utils";
import { botaoDourado, campo, ligacaoTexto, pequeno, rotulo } from "./styles";

const initialState: InterestState = { status: "idle" };

/** Formulário da lista de interessados (página "Em construção"), sobre fundo azul-marinho. */
export function InterestForm() {
  const [state, formAction, pending] = useActionState(registerInterestAction, initialState);
  const successRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (state.status === "success") {
      successRef.current?.focus();
      trackInterestSignup();
    }
  }, [state.status]);

  if (state.status === "success") {
    return (
      <p
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="m-0 border-y border-night-line py-6 text-[18px] leading-[1.6] outline-none"
      >
        <strong className="font-semibold">Está feito.</strong> Vais ser dos primeiros a saber quando abrirmos.
      </p>
    );
  }

  const error = state.status === "error" ? state.message : null;

  return (
    <form action={formAction} noValidate className="flex w-full flex-col gap-3">
      <label htmlFor="interesse-email" className={rotulo}>
        O teu email
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="interesse-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          required
          maxLength={254}
          // O React limpa o formulário depois de cada envio: repõe o que foi escrito se der erro.
          defaultValue={state.status === "error" ? state.email : undefined}
          key={state.status === "error" ? `erro-${state.email}-${state.message}` : "vazio"}
          placeholder="nome@oficina.pt"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "interesse-erro interesse-nota" : "interesse-nota"}
          className={cn(campo, "min-w-0 sm:flex-1")}
        />
        {/* Armadilha para robôs: invisível para pessoas e leitores de ecrã. */}
        <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor="interesse-empresa">Empresa</label>
          <input id="interesse-empresa" name="empresa" type="text" tabIndex={-1} autoComplete="off" />
        </div>
        <button
          type="submit"
          disabled={pending}
          data-clique="em-construcao:avisem-me"
          className={cn(botaoDourado, "min-h-14 shrink-0 px-7 text-[18px]")}
        >
          {pending ? "A guardar…" : "Avisem-me"}
        </button>
      </div>
      <p id="interesse-erro" role="alert" className="m-0 text-[16px] leading-[1.5] text-danger-on-dark empty:hidden">
        {error}
      </p>
      <p id="interesse-nota" className={cn(pequeno, "m-0 max-w-[33em] text-on-dark-2")}>
        Só usamos o email para te avisar do lançamento. Sem publicidade, e podes pedir para o
        apagarmos quando quiseres.{" "}
        <Link href="/termos#privacidade" data-clique="em-construcao:privacidade" className={ligacaoTexto}>
          Privacidade
        </Link>
      </p>
    </form>
  );
}

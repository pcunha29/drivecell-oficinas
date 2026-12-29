"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { confirmAccessAction, type ConfirmAccessState } from "@/app/auth/continuar/actions";
import { AuthPage, FormError } from "@/components/auth/auth-page";
import { botao } from "@/components/marketing/styles";
import {
  CONFIRM_MESSAGES,
  hashDestination,
  hashErrorMessage,
  parseAuthHash,
} from "@/lib/auth-confirm";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const initialState: ConfirmAccessState = { error: null };
const buttonClass = cn(botao, "min-h-14 w-full text-[18px]");

type Props = {
  tokenHash: string;
  type: string;
  next: string;
  /** Há token_hash válido na query: mostra o botão "Continuar". Sem ele, lê o fragmento do URL. */
  hasToken: boolean;
};

type HashState = { status: "checking" } | { status: "error"; message: string };

/** Abre a sessão a partir do fragmento #access_token=… (template de email por omissão). */
function useHashSession(enabled: boolean, next: string): HashState | null {
  const [state, setState] = useState<HashState | null>(enabled ? { status: "checking" } : null);

  useEffect(() => {
    if (!enabled) return;
    const hash = window.location.hash;
    // O fragmento traz tokens: tirá-lo já da barra de endereço e do histórico.
    window.history.replaceState(null, "", window.location.pathname + window.location.search);

    let cancelled = false;
    const fail = (message: string) => {
      if (!cancelled) setState({ status: "error", message });
    };

    async function openSession() {
      const parsed = parseAuthHash(hash);
      if (!parsed) return fail(CONFIRM_MESSAGES.expired);
      if (parsed.kind === "error") return fail(hashErrorMessage(parsed));

      const { error } = await createClient().auth.setSession({
        access_token: parsed.accessToken,
        refresh_token: parsed.refreshToken,
      });
      if (error) return fail(hashErrorMessage({ code: error.code ?? "", description: error.message }));
      // Navegação completa: o servidor passa a ver a sessão nos cookies.
      if (!cancelled) window.location.replace(hashDestination(parsed.type, next));
    }

    openSession().catch(() => fail(CONFIRM_MESSAGES.generic));
    return () => {
      cancelled = true;
    };
  }, [enabled, next]);

  return state;
}

export function ConfirmAccessForm({ tokenHash, type, next, hasToken }: Props) {
  const [state, formAction, pending] = useActionState(confirmAccessAction, initialState);
  const hash = useHashSession(!hasToken, next);

  const error = hash?.status === "error" ? hash.message : state.error;
  const checking = hash?.status === "checking";
  const failed = Boolean(error);

  return (
    <AuthPage
      title={failed ? "Link sem efeito" : checking ? "A confirmar o acesso" : "Confirma o acesso"}
      intro={
        failed ? null : (
          <span role={checking ? "status" : undefined}>
            {checking
              ? "Só um momento: estamos a abrir a tua conta."
              : "Carrega em Continuar para entrares e definires a tua palavra-passe."}
          </span>
        )
      }
    >
      <form action={formAction} className="flex flex-col gap-6">
        <input type="hidden" name="token_hash" value={tokenHash} />
        <input type="hidden" name="type" value={type} />
        <input type="hidden" name="next" value={next} />

        <FormError message={error} />

        {failed ? (
          <Link href="/entrar" className={buttonClass}>
            Ir para a entrada
          </Link>
        ) : checking ? null : (
          <button type="submit" disabled={pending} className={buttonClass}>
            {pending ? "A confirmar…" : "Continuar"}
          </button>
        )}
      </form>
    </AuthPage>
  );
}

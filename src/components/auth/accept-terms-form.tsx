"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { AuthPage, FormError } from "@/components/auth/auth-page";
import { TERMS_REQUIRED_MESSAGE, TermsCheckbox } from "@/components/auth/terms-checkbox";
import { botao, ligacaoTexto, texto } from "@/components/marketing/styles";
import { acceptCurrentTerms } from "@/lib/terms";
import { cn } from "@/lib/utils";

/** Aceitação dos termos para contas já ativas (primeiro acesso sem checkbox ou versão nova). */
export function AcceptTermsForm({ email, isUpdate }: { email: string; isUpdate: boolean }) {
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    if (!checked) {
      setFieldError(TERMS_REQUIRED_MESSAGE);
      return;
    }
    setBusy(true);
    const error = await acceptCurrentTerms(createClient());
    if (error) {
      setFormError(error);
      setBusy(false);
      return;
    }
    router.replace("/app");
    router.refresh();
  };

  return (
    <AuthPage
      title={isUpdate ? "Atualizámos os termos" : "Antes de começares"}
      intro={
        <>
          {isUpdate
            ? "Para continuares a usar a DriveCell Oficinas, lê e aceita a nova versão."
            : "Para usares a DriveCell Oficinas, lê e aceita os termos de utilização e a política de privacidade."}
          {email ? (
            <>
              {" "}
              Entraste como <strong className="font-semibold break-words text-night">{email}</strong>.
            </>
          ) : null}
        </>
      }
    >
      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
        <TermsCheckbox
          id="at-terms"
          checked={checked}
          error={fieldError}
          onChange={(e) => {
            setChecked(e.target.checked);
            if (e.target.checked) setFieldError(undefined);
          }}
        />

        <FormError message={formError} />

        <button type="submit" disabled={busy} aria-busy={busy || undefined} className={cn(botao, "min-h-14 w-full text-[18px]")}>
          {busy ? "A guardar…" : "Aceitar e continuar"}
        </button>

        <p className={texto}>
          Não queres continuar?{" "}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- termina a sessão, não é uma página: um <Link> podia pré-carregá-la */}
          <a href="/auth/signout" className={ligacaoTexto}>
            Terminar sessão
          </a>
        </p>
      </form>
    </AuthPage>
  );
}

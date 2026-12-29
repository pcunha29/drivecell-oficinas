import type { InputHTMLAttributes } from "react";
import { erroCampo, ligacaoTexto } from "@/components/marketing/styles";
import { TERMS_VERSION } from "@/content/legal";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  error?: string;
};

/** Checkbox "Li e aceito os Termos e a Política de Privacidade" (abre os documentos noutro separador). */
export function TermsCheckbox({ error, id = "terms", ...input }: Props) {
  const errorId = `${id}-error`;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-start gap-3">
        <input
          id={id}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="mt-px size-6 shrink-0 cursor-pointer accent-night"
          {...input}
        />
        <label htmlFor={id} className="-my-2.5 cursor-pointer py-2.5 text-[16px] leading-[1.6] text-ink-2">
          Li e aceito os{" "}
          <a href="/termos" target="_blank" rel="noopener noreferrer" className={ligacaoTexto}>
            Termos de utilização
          </a>{" "}
          e a{" "}
          <a
            href="/termos#privacidade"
            target="_blank"
            rel="noopener noreferrer"
            className={ligacaoTexto}
          >
            Política de privacidade
          </a>{" "}
          <span className="whitespace-nowrap">(versão {TERMS_VERSION})</span>.
        </label>
      </div>
      {error ? (
        <p id={errorId} className={erroCampo}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

export const TERMS_REQUIRED_MESSAGE = "Para continuar, tens de aceitar os Termos e a Política de privacidade.";

import type { ReactNode, Ref } from "react";
import { coluna, h2, metades, texto } from "@/components/marketing/styles";
import { cn } from "@/lib/utils";

type AuthPageProps = {
  /** Título da página (h1). Um só: muda com o estado do formulário. */
  title: string;
  /** Para levar o foco ao título quando o estado muda (ex.: recuperar a palavra-passe). */
  titleRef?: Ref<HTMLHeadingElement>;
  /** Uma frase por baixo do título. */
  intro?: ReactNode;
  /** Ajuda por baixo da introdução; no telemóvel fica depois do formulário. */
  help?: ReactNode;
  /** Formulário ou ações. */
  children: ReactNode;
};

/** Corpo das páginas de entrada e da conta: título à esquerda, formulário à direita. */
export function AuthPage({ title, titleRef, intro, help, children }: AuthPageProps) {
  return (
    <div className={cn(coluna, metades, "grid flex-1 content-start gap-y-8 pt-10 pb-16 md:pt-20 md:pb-24 lg:grid-rows-[auto_1fr]")}>
      <div>
        <h1 ref={titleRef} tabIndex={titleRef ? -1 : undefined} className={cn(h2, "outline-none")}>
          {title}
        </h1>
        {intro && <div className={cn(texto, "mt-4 max-w-[33em]")}>{intro}</div>}
      </div>
      <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-2">{children}</div>
      {help && <div className="self-start max-lg:border-t max-lg:border-night/20 max-lg:pt-8">{help}</div>}
    </div>
  );
}

/** Caixa de erro do formulário. Fica sempre no ecrã, vazia, para o leitor de ecrã anunciar a mensagem. */
export function FormError({ message }: { message: string | null }) {
  return (
    <div role="alert" className="empty:hidden">
      {message ? (
        <p className="m-0 rounded-[8px] border border-danger/40 bg-danger-soft px-4 py-3 text-[16px] leading-[1.5] text-danger">
          {message}
        </p>
      ) : null}
    </div>
  );
}

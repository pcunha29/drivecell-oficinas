import { cn } from "@/lib/utils";
import { nomeETexto, texto } from "./styles";

/** Passos em linhas finas: nome na 1.ª coluna, texto a partir da 2.ª. */
export function StepList({ steps, className }: { steps: readonly { title: string; text: string }[]; className?: string }) {
  return (
    <ol className={cn("m-0 list-none border-t border-night/20 p-0", className)}>
      {steps.map((step) => (
        <li key={step.title} className={cn("border-b border-night/20 py-6", nomeETexto)}>
          <h3 className="m-0 text-[18px] leading-[1.6] font-semibold md:pr-6">{step.title}</h3>
          <p className={cn(texto, "max-w-[38em] max-md:mt-1")}>{step.text}</p>
        </li>
      ))}
    </ol>
  );
}

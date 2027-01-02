"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { trackDemoCta, trackTrialFormOpen, type DemoCtaOrigin } from "@/lib/analytics/events";
import { PRICING } from "@/lib/pricing";
import { canOpenDialog, TrialDialog } from "./trial-dialog";

/** Páginas que acabam no bloco de contacto (<ContactSection>); nas outras, a ligação vai ao da página inicial. */
const PAGES_WITH_CONTACT = ["/", "/precos"];

type Props = {
  origin: DemoCtaOrigin;
  className?: string;
  /** Mensagem já escrita no WhatsApp, para quem preferir falar já. */
  message?: string;
  /** Marca o botão para as estatísticas da oficina de exemplo. */
  "data-medir"?: string;
};

/**
 * "Pedir 30 dias grátis": abre o formulário numa janela, sem sair da página. Por baixo é uma ligação ao bloco de
 * contacto, onde está o mesmo formulário: serve enquanto o código não arranca e nos browsers sem <dialog>.
 */
export function DemoButton({ origin, className, message, "data-medir": medir }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Link
        href={PAGES_WITH_CONTACT.includes(pathname) ? "#contacto" : "/#contacto"}
        role="button"
        aria-haspopup="dialog"
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey) return;
          trackDemoCta(origin);
          if (!canOpenDialog()) return;
          e.preventDefault();
          trackTrialFormOpen(origin);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          // Um botão também se carrega com a barra de espaços.
          if (e.key !== " ") return;
          e.preventDefault();
          e.currentTarget.click();
        }}
        data-medir={medir}
        className={className}
      >
        Pedir {PRICING.trialDays} dias grátis
      </Link>
      {open && <TrialDialog origin={origin} message={message} onClose={() => setOpen(false)} />}
    </>
  );
}

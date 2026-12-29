"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { trackDemoCta, type DemoCtaOrigin } from "@/lib/analytics/events";
import { TRIAL_WHATSAPP_TEXT, whatsappUrl } from "@/lib/contact";
import { PRICING } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { TrackedContactLink } from "./tracked-contact-link";

const LABEL = `Pedir ${PRICING.trialDays} dias grátis`;
const LABEL_MOBILE = `${LABEL} por WhatsApp`;

/** Páginas que acabam no bloco de contacto (<ContactSection>); nas outras, o botão vai ao da página inicial. */
const PAGES_WITH_CONTACT = ["/", "/precos"];

type Props = {
  origin: DemoCtaOrigin;
  className?: string;
  /** Texto curto também no telemóvel (cabeçalho). */
  short?: boolean;
  /** Outro texto para o botão, igual no computador e no telemóvel (ex.: na oficina de exemplo). */
  label?: string;
  /** Mensagem já escrita no WhatsApp. */
  message?: string;
  /** Marca o botão para as estatísticas da oficina de exemplo. */
  "data-medir"?: string;
};

/**
 * "Pedir 30 dias grátis". No computador desce até ao contacto; no telemóvel abre logo o WhatsApp
 * com a mensagem escrita. São dois links e o CSS mostra um: o endereço é sempre o certo, mesmo sem JavaScript.
 */
export function DemoButton({
  origin,
  className,
  short,
  label,
  message = TRIAL_WHATSAPP_TEXT,
  "data-medir": medir,
}: Props) {
  const pathname = usePathname();
  return (
    <>
      <TrackedContactLink
        channel="whatsapp"
        origin={origin}
        href={whatsappUrl(message)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label ? `${label} por WhatsApp` : LABEL_MOBILE}
        data-medir={medir}
        className={cn(className, "md:hidden")}
      >
        {label ?? (short ? LABEL : LABEL_MOBILE)}
      </TrackedContactLink>
      <Link
        href={PAGES_WITH_CONTACT.includes(pathname) ? "#contacto" : "/#contacto"}
        onClick={() => trackDemoCta(origin)}
        data-medir={medir}
        className={cn(className, "max-md:hidden")}
      >
        {label ?? LABEL}
      </Link>
    </>
  );
}

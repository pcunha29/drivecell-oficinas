"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { trackDemoCta, type DemoCtaOrigin } from "@/lib/analytics/events";
import { DEMO_WHATSAPP_TEXT, whatsappUrl } from "@/lib/contact";
import { cn } from "@/lib/utils";
import { TrackedContactLink } from "./tracked-contact-link";

const LABEL = "Pedir demonstração";
const LABEL_MOBILE = "Pedir demonstração por WhatsApp";

/** Páginas que acabam no bloco de contacto (<ContactSection>); nas outras, o botão vai ao da página inicial. */
const PAGES_WITH_CONTACT = ["/", "/precos"];

type Props = {
  origin: DemoCtaOrigin;
  className?: string;
  /** Texto curto também no telemóvel (cabeçalho). */
  short?: boolean;
};

/**
 * "Pedir demonstração". No computador desce até ao contacto; no telemóvel abre logo o WhatsApp
 * com a mensagem escrita. São dois links e o CSS mostra um: o endereço é sempre o certo, mesmo sem JavaScript.
 */
export function DemoButton({ origin, className, short }: Props) {
  const pathname = usePathname();
  return (
    <>
      <TrackedContactLink
        channel="whatsapp"
        origin={origin}
        href={whatsappUrl(DEMO_WHATSAPP_TEXT)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={LABEL_MOBILE}
        className={cn(className, "md:hidden")}
      >
        {short ? LABEL : LABEL_MOBILE}
      </TrackedContactLink>
      <Link
        href={PAGES_WITH_CONTACT.includes(pathname) ? "#contacto" : "/#contacto"}
        onClick={() => trackDemoCta(origin)}
        className={cn(className, "max-md:hidden")}
      >
        {LABEL}
      </Link>
    </>
  );
}

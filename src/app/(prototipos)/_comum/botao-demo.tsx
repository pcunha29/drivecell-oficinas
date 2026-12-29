"use client";

import { tagContactLink, trackDemoCta, type DemoCtaOrigin } from "@/lib/analytics/events";
import { whatsappUrl } from "@/lib/contact";
import { contact, hero } from "../_conteudo-curto";

/**
 * "Pedir demonstração". No computador desce até ao contacto; no telemóvel abre logo o
 * WhatsApp com a mensagem escrita. `longo` mostra "por WhatsApp" nos ecrãs pequenos.
 * Ao passar para a homepage real: acrescentar "hero" a DemoOrigin e contar como pedido.
 */
export function BotaoDemo({ origin, longo, className }: { origin: DemoCtaOrigin; longo?: boolean; className?: string }) {
  return (
    <a
      href="#contacto"
      className={className}
      onClick={(e) => {
        trackDemoCta(origin);
        if (!window.matchMedia("(max-width: 767px)").matches) return;
        const link = e.currentTarget;
        link.dataset.baseHref = whatsappUrl(contact.whatsappText);
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        tagContactLink(link);
      }}
    >
      {longo ? (
        <>
          <span className="max-md:hidden">{hero.cta}</span>
          <span className="md:hidden">{hero.ctaMobile}</span>
        </>
      ) : (
        hero.cta
      )}
    </a>
  );
}

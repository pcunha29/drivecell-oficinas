import { CONTACT_EMAIL, CONTACT_PHONE_LABEL, DEMO_EMAIL_SUBJECT, DEMO_WHATSAPP_TEXT, mailtoUrl, whatsappUrl } from "@/lib/contact";
import { cn } from "@/lib/utils";
import { botaoDourado, coluna, entreSeccoes, h2, ligacao, metades } from "./styles";
import { TrackedContactLink } from "./tracked-contact-link";

/** Fecho da página: marcar uma demonstração. É sempre a última secção, pegada ao rodapé (mesmo fundo, uma linha entre os dois). */
export function ContactSection() {
  return (
    <section id="contacto" aria-labelledby="t-contacto" className={cn(entreSeccoes, "scroll-mt-16 bg-night text-white lg:scroll-mt-0")}>
      <div className={coluna}>
        <div className={cn(metades, "grid gap-8 border-b border-night-line pt-16 pb-14 md:pt-24 md:pb-20")}>
          <div>
            <h2 id="t-contacto" className={h2}>
              Marca uma demonstração
            </h2>
            <p className="m-0 mt-4 max-w-[34em] text-[18px] leading-[1.6] text-on-dark">
              Mostramos-te o programa com uma oficina de exemplo e, se fizer sentido, configuramos a tua.
            </p>
          </div>
          {/* A partir de 1280 px o botão enche a 3.ª coluna e o email começa na 4.ª. */}
          <div className="flex flex-col items-start gap-3 text-[18px] xl:grid xl:grid-cols-2 xl:items-center xl:gap-x-10 xl:self-start">
            <TrackedContactLink
              channel="whatsapp"
              origin="bloco-contacto"
              href={whatsappUrl(DEMO_WHATSAPP_TEXT)}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(botaoDourado, "min-h-14 px-7 whitespace-nowrap max-md:w-full xl:w-full xl:px-2")}
            >
              WhatsApp {CONTACT_PHONE_LABEL}
            </TrackedContactLink>
            <TrackedContactLink channel="email" origin="bloco-contacto" href={mailtoUrl(DEMO_EMAIL_SUBJECT)} className={ligacao}>
              {CONTACT_EMAIL}
            </TrackedContactLink>
          </div>
        </div>
      </div>
    </section>
  );
}

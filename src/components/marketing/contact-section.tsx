import { CONTACT_EMAIL, CONTACT_PHONE_LABEL, SHOW_WHATSAPP_TEXT, TRIAL_MAILTO, TRIAL_WHATSAPP_TEXT, whatsappUrl } from "@/lib/contact";
import { PRICING } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { botaoDourado, coluna, entreSeccoes, h2, ligacao, ligacaoTexto, metades, pequeno } from "./styles";
import { TrackedContactLink } from "./tracked-contact-link";
import { WhatsappQr } from "./whatsapp-qr";

/** Fecho da página: pedir os dias grátis. É sempre a última secção, pegada ao rodapé (mesmo fundo, uma linha entre os dois). */
export function ContactSection() {
  return (
    <section id="contacto" aria-labelledby="t-contacto" className={cn(entreSeccoes, "scroll-mt-16 bg-night text-white lg:scroll-mt-0")}>
      <div className={coluna}>
        <div className={cn(metades, "grid gap-8 border-b border-night-line pt-16 pb-14 md:pt-24 md:pb-20")}>
          <div>
            <h2 id="t-contacto" className={h2}>
              Pede os teus {PRICING.trialDays} dias grátis
            </h2>
            <p className="m-0 mt-4 max-w-[34em] text-[18px] leading-[1.6] text-on-dark">
              Com os teus clientes e os teus carros. Criamos a conta, ensinamos a equipa e só aí começam a contar os {PRICING.trialDays} dias. Sem
              cartão. No fim, só continuas se quiseres.
            </p>
          </div>
          {/* No computador, o contacto fica na 3.ª coluna e o código QR na 4.ª. */}
          <div className="lg:grid lg:grid-cols-2 lg:gap-x-10">
            <div className="flex flex-col items-start gap-3 text-[18px]">
              <TrackedContactLink
                channel="whatsapp"
                origin="bloco-contacto"
                href={whatsappUrl(TRIAL_WHATSAPP_TEXT)}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(botaoDourado, "min-h-14 px-7 whitespace-nowrap max-md:w-full lg:w-full lg:px-2 lg:text-[16px] xl:text-[18px]")}
              >
                WhatsApp {CONTACT_PHONE_LABEL}
              </TrackedContactLink>
              <TrackedContactLink channel="email" origin="bloco-contacto" href={TRIAL_MAILTO} className={ligacao}>
                {CONTACT_EMAIL}
              </TrackedContactLink>
              <p className={cn(pequeno, "m-0 text-on-dark")}>
                Preferes que te mostremos?{" "}
                <TrackedContactLink
                  channel="whatsapp"
                  origin="mostrar"
                  href={whatsappUrl(SHOW_WHATSAPP_TEXT)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(ligacaoTexto, "whitespace-nowrap text-white")}
                >
                  Fala connosco.
                </TrackedContactLink>
              </p>
            </div>
            <figure className="m-0 max-lg:hidden">
              <WhatsappQr className="block size-40" />
              <figcaption className={cn(pequeno, "mt-3 text-on-dark")}>
                Ou lê com o telemóvel: abre o WhatsApp com a mensagem escrita.
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}

import { CONTACT_EMAIL, TRIAL_MAILTO } from "@/lib/contact";
import { PRICING } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { coluna, entreSeccoes, h2, ligacaoTexto, metades, pequeno } from "./styles";
import { TrackedContactLink } from "./tracked-contact-link";
import { TrialForm } from "./trial-form";
import { WhatsappQr } from "./whatsapp-qr";

/** Fecho da página: pedir os dias grátis. É sempre a última secção, pegada ao rodapé (mesmo fundo, uma linha entre os dois). */
export function ContactSection() {
  return (
    <section id="contacto" aria-labelledby="t-contacto" className={cn(entreSeccoes, "scroll-mt-16 bg-night text-white lg:scroll-mt-0")}>
      <div className={coluna}>
        {/* No computador: texto e outros contactos à esquerda, formulário a partir da 3.ª coluna. */}
        <div
          className={cn(
            metades,
            "grid gap-y-8 border-b border-night-line pt-16 pb-14 md:pt-24 md:pb-20 lg:grid-rows-[auto_1fr] lg:gap-y-10",
          )}
        >
          <div>
            <h2 id="t-contacto" className={h2}>
              Pede os teus {PRICING.trialDays} dias grátis
            </h2>
            <p className="m-0 mt-4 max-w-[34em] text-[18px] leading-[1.6] text-on-dark">
              Experimentas com os teus clientes. Criamos a conta, ensinamos a equipa e só aí começam a contar os {PRICING.trialDays} dias. Sem
              cartão. No fim, só continuas se quiseres.
            </p>
          </div>
          <TrialForm origin="bloco-contacto" className="lg:col-start-2 lg:row-span-2 lg:row-start-1" />
          <div className="lg:grid lg:grid-cols-2 lg:gap-x-10">
            <figure className="m-0 max-lg:hidden">
              <WhatsappQr className="block size-40" />
              <figcaption className={cn(pequeno, "mt-3 text-on-dark")}>
                Lê com o telemóvel: abre o WhatsApp com a mensagem escrita.
              </figcaption>
            </figure>
            <p className="m-0 text-[18px] leading-[1.6] text-on-dark">
              Ou escreve para{" "}
              <TrackedContactLink
                channel="email"
                origin="bloco-contacto"
                href={TRIAL_MAILTO}
                className={cn(ligacaoTexto, "whitespace-nowrap text-white")}
              >
                {CONTACT_EMAIL}
              </TrackedContactLink>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

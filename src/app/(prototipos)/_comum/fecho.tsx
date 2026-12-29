import Link from "next/link";
import { DrivecellLogo } from "@/components/brand/drivecell-logo";
import { FacebookIcon, InstagramIcon } from "@/components/marketing/contact-icons";
import { TrackedContactLink } from "@/components/marketing/tracked-contact-link";
import { CONTACT_EMAIL, CONTACT_PHONE, mailtoUrl, SOCIAL_LINKS, whatsappUrl } from "@/lib/contact";
import { cn } from "@/lib/utils";
import { company, contact } from "../_conteudo-curto";

const REDES = [
  { href: SOCIAL_LINKS.instagram, nome: "DriveCell no Instagram", Icone: InstagramIcon },
  { href: SOCIAL_LINKS.facebook, nome: "DriveCell no Facebook", Icone: FacebookIcon },
];

/** +351913614963 → 913 614 963 */
export const telefone = CONTACT_PHONE.replace(/^\+351/, "").replace(/(\d{3})(?=\d)/g, "$1\u00A0");

/** Contacto e rodapé, no bloco azul-marinho que fecha a página. `metades` é a divisão em duas colunas da página. */
export function Fecho({ coluna, metades, h2, botao, className }: { coluna: string; metades: string; h2: string; botao: string; className?: string }) {
  return (
    <div className={cn("bg-night text-white", className)}>
      <section id="contacto" aria-labelledby="t-contacto" className={cn(coluna, metades, "grid scroll-mt-16 gap-8 pt-16 md:pt-24 lg:scroll-mt-0")}>
        <div>
          <h2 id="t-contacto" className={cn(h2, "text-white")}>{contact.title}</h2>
          <p className="m-0 mt-4 max-w-[34em] text-[18px] leading-[1.6] text-on-dark">{contact.text}</p>
        </div>
        <div className="flex flex-col items-start gap-3 text-[18px] xl:grid xl:grid-cols-2 xl:items-center xl:gap-x-10 xl:self-start">
          <TrackedContactLink
            channel="whatsapp"
            origin="bloco-contacto"
            href={whatsappUrl(contact.whatsappText)}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(botao, "min-h-14 px-7 max-md:w-full xl:w-full xl:px-2")}
          >
            WhatsApp {telefone}
          </TrackedContactLink>
          <TrackedContactLink
            channel="email"
            origin="bloco-contacto"
            href={mailtoUrl(contact.emailSubject)}
            className="inline-flex min-h-12 items-center justify-self-start underline decoration-1 underline-offset-[6px] hover:decoration-2"
          >
            {CONTACT_EMAIL}
          </TrackedContactLink>
        </div>
      </section>
      <footer className={cn(coluna, "pt-14 pb-8 text-[16px] leading-[1.6] text-on-dark-2 md:pt-20")}>
        <div className={cn(metades, "relative grid gap-y-3 border-t border-night-line pt-4")}>
          <div>
            <div className="flex min-h-12 items-center">
              <DrivecellLogo variant="white" height={20} />
            </div>
            {/* Separados por espaço, sem pontos. No telemóvel, a empresa fica numa linha e o resto na seguinte. */}
            <p className="m-0 flex flex-wrap gap-x-5">
              {company.map((dado) => (
                <span key={dado} className="max-md:first:basis-full">{dado}</span>
              ))}
            </p>
          </div>
          <div className="flex items-start justify-between">
            <nav aria-label="Rodapé">
              <ul className="m-0 flex list-none flex-wrap gap-x-6 p-0">
                {[
                  ["/modelos", "Modelos grátis"],
                  ["/termos", "Termos"],
                  ["/termos#privacidade", "Privacidade"],
                ].map(([href, rotulo]) => (
                  <li key={href}>
                    <Link href={href} className="inline-flex min-h-12 items-center underline-offset-[6px] hover:underline">
                      {rotulo}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            {/* No telemóvel os ícones sobem para a linha do logótipo. */}
            <ul aria-label="Redes sociais" className="m-0 -mr-3.5 flex list-none p-0 max-lg:absolute max-lg:top-4 max-lg:right-0">
              {REDES.map(({ href, nome, Icone }) => (
                <li key={href}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={nome}
                    title={nome}
                    className="inline-flex size-12 items-center justify-center transition-colors hover:text-white [&_svg]:size-5"
                  >
                    <Icone />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}

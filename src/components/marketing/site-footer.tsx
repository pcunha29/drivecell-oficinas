import Link from "next/link";
import { DrivecellLogo } from "@/components/brand/drivecell-logo";
import { SOCIAL_LINKS } from "@/lib/contact";
import { cn } from "@/lib/utils";
import { FacebookIcon, InstagramIcon } from "./contact-icons";
import { coluna, metades } from "./styles";

const COMPANY = ["Flachbau Unipessoal, Lda", "NIF 518094650", "Portugal"];

const LINKS = [
  { id: "modelos", href: "/modelos", label: "Modelos grátis" },
  { id: "termos", href: "/termos", label: "Termos" },
  { id: "privacidade", href: "/termos#privacidade", label: "Privacidade" },
];

const SOCIALS = [
  { id: "instagram", href: SOCIAL_LINKS.instagram, label: "DriveCell no Instagram", Icon: InstagramIcon },
  { id: "facebook", href: SOCIAL_LINKS.facebook, label: "DriveCell no Facebook", Icon: FacebookIcon },
];

/** Rodapé em duas linhas, no mesmo azul-marinho do bloco de contacto que normalmente o antecede. */
export function SiteFooter() {
  return (
    <footer className="bg-night text-[16px] leading-[1.6] text-on-dark-2">
      <div className={cn(coluna, "pt-4 pb-8")}>
        <div className={cn(metades, "relative grid gap-y-3")}>
          <div>
            <div className="flex min-h-12 items-center">
              <DrivecellLogo variant="white" height={20} />
            </div>
            {/* Separados por espaço, sem pontos. No telemóvel, a empresa fica numa linha e o resto na seguinte. */}
            <p className="m-0 flex flex-wrap gap-x-5">
              {COMPANY.map((item) => (
                <span key={item} className="max-md:first:basis-full">
                  {item}
                </span>
              ))}
            </p>
          </div>
          <div className="flex items-start justify-between">
            <nav aria-label="Rodapé">
              <ul className="m-0 flex list-none flex-wrap gap-x-6 p-0">
                {LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      data-clique={`rodape:${link.id}`}
                      className="inline-flex min-h-12 items-center underline-offset-[6px] hover:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            {/* Até 1024 px os ícones sobem para a linha do logótipo. */}
            <ul aria-label="Redes sociais" className="m-0 -mr-3.5 flex list-none p-0 max-lg:absolute max-lg:top-0 max-lg:right-0">
              {SOCIALS.map(({ id, href, label, Icon }) => (
                <li key={href}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                    data-clique={`rodape:${id}`}
                    className="inline-flex size-12 items-center justify-center transition-colors hover:text-white [&_svg]:size-5"
                  >
                    <Icon />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}

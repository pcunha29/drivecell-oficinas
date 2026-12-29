import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";
import { h3, ligacao, texto } from "@/components/marketing/styles";
import { TrackedContactLink } from "@/components/marketing/tracked-contact-link";
import { CONTACT_EMAIL, CONTACT_PHONE_LABEL, TRIAL_MAILTO, TRIAL_WHATSAPP_TEXT, whatsappUrl } from "@/lib/contact";
import { PRICING } from "@/lib/pricing";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Entrar",
  description: "Entra na tua oficina na DriveCell Oficinas com Google ou com email e palavra-passe.",
};

const ERROR_MESSAGES: Record<string, string> = {
  auth: "Não foi possível concluir o login. Tenta outra vez.",
  sem_conta:
    `Não há nenhuma conta DriveCell com esse email Google. As contas são criadas por nós: entra com o email onde recebeste o convite ou pede-nos os ${PRICING.trialDays} dias grátis.`,
};

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function EntrarPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const errorKey = firstParam(params.error);
  const initialError = errorKey ? ERROR_MESSAGES[errorKey] : undefined;
  const next = firstParam(params.next);

  return <LoginForm next={next} initialError={initialError} help={<NoAccountHelp />} />;
}

/** Não há registo: as contas são criadas por nós, a pedido da oficina. */
function NoAccountHelp() {
  return (
    <>
      <h2 className={h3}>Ainda não tens conta?</h2>
      <p className={cn(texto, "mt-2 max-w-[33em]")}>
        Somos nós que a criamos. Pede os {PRICING.trialDays} dias grátis e recebes o convite por email.
      </p>
      <p className="m-0 mt-2 flex flex-col items-start text-[18px]">
        <TrackedContactLink
          channel="whatsapp"
          origin="entrar"
          href={whatsappUrl(TRIAL_WHATSAPP_TEXT)}
          target="_blank"
          rel="noopener noreferrer"
          className={ligacao}
        >
          WhatsApp {CONTACT_PHONE_LABEL}
        </TrackedContactLink>
        <TrackedContactLink channel="email" origin="entrar" href={TRIAL_MAILTO} className={ligacao}>
          {CONTACT_EMAIL}
        </TrackedContactLink>
      </p>
    </>
  );
}

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SetPasswordForm } from "@/components/auth/set-password-form";
import { createClient } from "@/lib/supabase/server";
import { hasAcceptedCurrentTerms } from "@/lib/terms";

export const metadata: Metadata = {
  title: "Definir palavra-passe",
  robots: { index: false, follow: false },
};

// Depende da sessão: nunca pré-renderizar.
export const dynamic = "force-dynamic";

const PATH = "/conta/definir-palavra-passe";

export default async function DefinirPalavraPassePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect(`/entrar?next=${encodeURIComponent(PATH)}`);

  // Convidados pelo admin nunca aceitaram os termos: pede-se aqui, no primeiro acesso.
  const needsTerms = !(await hasAcceptedCurrentTerms(supabase, user.id));

  return <SetPasswordForm email={user.email ?? ""} needsTerms={needsTerms} />;
}

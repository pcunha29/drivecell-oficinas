import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthPage } from "@/components/auth/auth-page";
import { SiteShell } from "@/components/marketing/site-shell";
import { botao, botaoContorno, ligacao } from "@/components/marketing/styles";
import { mailtoUrl, whatsappUrl } from "@/lib/contact";
import { isAdminEmail } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Conta sem oficina",
  robots: { index: false, follow: false },
};

// Depende da sessão: nunca pré-renderizar.
export const dynamic = "force-dynamic";

export default async function SemOficinaPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/entrar?next=/sem-oficina");
  if (isAdminEmail(user.email)) redirect("/admin");

  const { data: membership } = await supabase
    .from("workshop_members")
    .select("workshop_id")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (membership) redirect("/app");

  return (
    <SiteShell account>
      <AuthPage
        title="Ainda sem oficina"
        intro={
          <>
            A tua conta
            {user.email ? (
              <>
                {" "}
                (<strong className="font-semibold break-words text-night">{user.email}</strong>)
              </>
            ) : null}{" "}
            ainda não está associada a uma oficina. Fala connosco.
          </>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:gap-x-10">
          <a
            href={whatsappUrl("Olá! A minha conta DriveCell Oficinas ainda não tem oficina associada.")}
            target="_blank"
            rel="noopener noreferrer"
            data-clique="sem-oficina:whatsapp"
            className={cn(botao, "min-h-14 px-7 text-[18px]")}
          >
            WhatsApp
          </a>
          <a
            href={mailtoUrl("Conta sem oficina - DriveCell Oficinas")}
            data-clique="sem-oficina:email"
            className={cn(botaoContorno, "min-h-14 px-7 text-[18px]")}
          >
            Email
          </a>
        </div>
        <form action="/auth/signout" method="post" className="m-0 mt-4">
          <button
            type="submit"
            data-clique="sem-oficina:sair"
            className={cn(ligacao, "min-w-12 cursor-pointer border-0 bg-transparent p-0 text-[18px]")}
          >
            Sair
          </button>
        </form>
      </AuthPage>
    </SiteShell>
  );
}

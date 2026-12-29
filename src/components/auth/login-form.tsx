"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { AuthError } from "@supabase/supabase-js";
import { safeNextPath } from "@/lib/safe-next-path";
import { createClient } from "@/lib/supabase/client";
import { AuthPage, FormError } from "@/components/auth/auth-page";
import { Turnstile, TURNSTILE_SITE_KEY } from "@/components/auth/turnstile";
import { GOOGLE_ENABLED, GoogleIcon } from "@/components/auth/google-icon";
import { botao, botaoContorno, campo, erroCampo, ligacao, ligacaoTexto, pequeno, rotulo } from "@/components/marketing/styles";
import { cn } from "@/lib/utils";

/** Página onde o link de recuperação (fluxo PKCE via /auth/callback) deixa o utilizador. */
const RESET_PASSWORD_PATH = "/conta/definir-palavra-passe";

const emailField = z
  .string()
  .trim()
  .min(1, "Indica o teu email.")
  .pipe(z.email("Indica um email válido."));

const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Indica a tua palavra-passe."),
});
type LoginValues = z.infer<typeof loginSchema>;

const recoverSchema = z.object({ email: emailField });
type RecoverValues = z.infer<typeof recoverSchema>;

const MESSAGES = {
  invalid: "Email ou palavra-passe incorretos.",
  unconfirmed: "Confirma primeiro o teu email - enviámos-te um link.",
  captcha: "A verificação de segurança falhou. Tenta outra vez.",
  captcha_missing: "Conclui a verificação de segurança antes de continuar.",
  rate_limit: "Demasiadas tentativas. Espera um pouco e tenta outra vez.",
  login_generic: "Não foi possível entrar. Tenta outra vez dentro de momentos.",
  recover_generic:
    "Não foi possível enviar o link. Tenta outra vez dentro de momentos.",
} as const;

function mapCommonError(error: AuthError): string | null {
  const code = error.code ?? "";
  const message = error.message.toLowerCase();
  if (code === "captcha_failed" || message.includes("captcha"))
    return MESSAGES.captcha;
  if (
    code === "over_email_send_rate_limit" ||
    code === "over_request_rate_limit" ||
    error.status === 429
  ) {
    return MESSAGES.rate_limit;
  }
  return null;
}

function mapLoginError(error: AuthError): string {
  const code = error.code ?? "";
  const message = error.message.toLowerCase();
  if (
    code === "invalid_credentials" ||
    message.includes("invalid login credentials")
  )
    return MESSAGES.invalid;
  if (code === "email_not_confirmed" || message.includes("email not confirmed"))
    return MESSAGES.unconfirmed;
  return mapCommonError(error) ?? MESSAGES.login_generic;
}

function mapRecoverError(error: AuthError): string {
  // Erros que revelariam se a conta existe não são mostrados (ver onRecover).
  return mapCommonError(error) ?? MESSAGES.recover_generic;
}

const submitClass = cn(botao, "min-h-14 w-full text-[18px]");
const textButtonClass = "cursor-pointer border-0 bg-transparent p-0";

const describedBy = (...ids: (string | false | undefined)[]) =>
  ids.filter(Boolean).join(" ") || undefined;

type Mode = "login" | "recover";

type LoginFormProps = {
  /** Caminho para onde ir depois do login (validado aqui). */
  next?: string;
  /** Mensagem vinda de `?error=` (ex.: falha no callback OAuth). */
  initialError?: string;
  /** Ajuda ao lado do formulário (ex.: "Ainda não tens conta?"), renderizada no servidor. */
  help?: ReactNode;
};

export function LoginForm({ next, initialError, help }: LoginFormProps) {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  // A mensagem de `?error=` só aparece na primeira visita ao modo de login.
  const [showInitialError, setShowInitialError] = useState(true);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const switched = useRef(false);

  useEffect(() => {
    if (switched.current) headingRef.current?.focus();
  }, [mode]);

  const switchTo = (target: Mode, currentEmail: string) => {
    switched.current = true;
    setShowInitialError(false);
    setEmail(currentEmail.trim());
    setMode(target);
  };

  return mode === "login" ? (
    <LoginMode
      headingRef={headingRef}
      next={safeNextPath(next)}
      initialError={showInitialError ? initialError : undefined}
      defaultEmail={email}
      help={help}
      onForgot={(currentEmail) => switchTo("recover", currentEmail)}
    />
  ) : (
    <RecoverMode
      headingRef={headingRef}
      defaultEmail={email}
      help={help}
      onBack={(currentEmail) => switchTo("login", currentEmail)}
    />
  );
}

type ModeProps = {
  headingRef: RefObject<HTMLHeadingElement | null>;
  defaultEmail: string;
  help?: ReactNode;
};

function LoginMode({
  headingRef,
  next,
  initialError,
  defaultEmail,
  help,
  onForgot,
}: ModeProps & {
  next: string;
  initialError?: string;
  onForgot: (email: string) => void;
}) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(
    initialError ?? null,
  );
  const [googleLoading, setGoogleLoading] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaResetKey, setCaptchaResetKey] = useState(0);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: defaultEmail, password: "" },
  });

  const onSubmit = async (values: LoginValues) => {
    setFormError(null);
    if (TURNSTILE_SITE_KEY && !captchaToken) {
      setFormError(MESSAGES.captcha_missing);
      return;
    }

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
      options: { captchaToken: captchaToken ?? undefined },
    });

    // Os tokens do Turnstile só servem uma vez.
    if (TURNSTILE_SITE_KEY) setCaptchaResetKey((key) => key + 1);

    if (error) {
      setFormError(mapLoginError(error));
      return;
    }

    setRedirecting(true);
    router.replace(next);
    router.refresh();
  };

  const onGoogle = async () => {
    setFormError(null);
    setGoogleLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        // Deixa escolher a conta Google (computador da oficina partilhado).
        queryParams: { prompt: "select_account" },
      },
    });
    if (error) {
      setGoogleLoading(false);
      setFormError(MESSAGES.login_generic);
    }
    // Sem erro, o navegador é redirecionado para a Google.
  };

  const busy = isSubmitting || redirecting || googleLoading;

  return (
    <AuthPage title="Entra na tua oficina" titleRef={headingRef} help={help}>
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
        {GOOGLE_ENABLED && (
          <>
            <button
              type="button"
              onClick={onGoogle}
              data-clique="entrar:google"
              disabled={busy}
              className={cn(botaoContorno, "min-h-14 w-full gap-3 text-[18px]")}
            >
              <GoogleIcon />
              {googleLoading ? "A abrir a Google…" : "Continuar com Google"}
            </button>

            <div className={cn(pequeno, "flex items-center gap-4 text-ink-2")} aria-hidden="true">
              <div className="h-px grow bg-night/20" />
              <span>ou com email</span>
              <div className="h-px grow bg-night/20" />
            </div>
          </>
        )}

        <div className="flex flex-col gap-2">
          <label htmlFor="l-email" className={rotulo}>
            Email
          </label>
          <input
            id="l-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="oficina@exemplo.pt"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={describedBy(errors.email && "l-email-error")}
            className={campo}
            {...register("email")}
          />
          {errors.email ? (
            <p id="l-email-error" className={erroCampo}>
              {errors.email.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-4">
            <label htmlFor="l-pass" className={rotulo}>
              Palavra-passe
            </label>
            {/* A margem negativa dá 44 px ao toque sem afastar o campo. */}
            <button
              type="button"
              onClick={() => onForgot(getValues("email"))}
              data-clique="entrar:esqueceste-te"
              className={cn(textButtonClass, ligacaoTexto, "-my-2.5 min-h-11 text-[16px]")}
            >
              Esqueceste-te?
            </button>
          </div>
          <input
            id="l-pass"
            type="password"
            autoComplete="current-password"
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={describedBy(errors.password && "l-pass-error")}
            className={campo}
            {...register("password")}
          />
          {errors.password ? (
            <p id="l-pass-error" className={erroCampo}>
              {errors.password.message}
            </p>
          ) : null}
        </div>

        <FormError message={formError} />

        <Turnstile onToken={setCaptchaToken} resetKey={captchaResetKey} />

        <button
          type="submit"
          disabled={busy}
          data-clique="entrar:entrar"
          aria-busy={isSubmitting || redirecting || undefined}
          className={submitClass}
        >
          {isSubmitting || redirecting ? "A entrar…" : "Entrar"}
        </button>

        <p className={cn(pequeno, "m-0 text-ink-2")}>Dados alojados na União Europeia.</p>
      </form>
    </AuthPage>
  );
}

function RecoverMode({
  headingRef,
  defaultEmail,
  help,
  onBack,
}: ModeProps & { onBack: (email: string) => void }) {
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (sent) headingRef.current?.focus();
  }, [sent, headingRef]);
  const [formError, setFormError] = useState<string | null>(null);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaResetKey, setCaptchaResetKey] = useState(0);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<RecoverValues>({
    resolver: zodResolver(recoverSchema),
    defaultValues: { email: defaultEmail },
  });

  const onRecover = async (values: RecoverValues) => {
    setFormError(null);
    if (TURNSTILE_SITE_KEY && !captchaToken) {
      setFormError(MESSAGES.captcha_missing);
      return;
    }

    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
      redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(RESET_PASSWORD_PATH)}`,
      captchaToken: captchaToken ?? undefined,
    });

    if (TURNSTILE_SITE_KEY) setCaptchaResetKey((key) => key + 1);

    // Só mostramos erros que não revelam se a conta existe (captcha, limite,
    // falha de rede). Tudo o resto segue para a confirmação neutra.
    const status = error?.status ?? 0;
    if (error && (mapCommonError(error) || status < 400 || status >= 500)) {
      setFormError(mapRecoverError(error));
      return;
    }

    setSent(true);
  };

  const backButton = (
    <button
      type="button"
      onClick={() => onBack(getValues("email"))}
      data-clique="entrar:voltar-a-entrar"
      className={cn(textButtonClass, ligacao, "self-start text-[18px]")}
    >
      Voltar a entrar
    </button>
  );

  if (sent) {
    return (
      <AuthPage
        title="Vê o teu email"
        titleRef={headingRef}
        intro={
          <span role="status">
            Se existir uma conta com este email, enviámos um link para definires uma nova palavra-passe.
          </span>
        }
        help={help}
      >
        {backButton}
      </AuthPage>
    );
  }

  return (
    <AuthPage
      title="Esqueceste-te da palavra-passe?"
      titleRef={headingRef}
      intro="Indica o email da tua conta. Enviamos-te um link para definires uma nova palavra-passe."
      help={help}
    >
      <form noValidate onSubmit={handleSubmit(onRecover)} className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <label htmlFor="rc-email" className={rotulo}>
            Email
          </label>
          <input
            id="rc-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="oficina@exemplo.pt"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={describedBy(errors.email && "rc-email-error")}
            className={campo}
            {...register("email")}
          />
          {errors.email ? (
            <p id="rc-email-error" className={erroCampo}>
              {errors.email.message}
            </p>
          ) : null}
        </div>

        <FormError message={formError} />

        <Turnstile onToken={setCaptchaToken} resetKey={captchaResetKey} />

        <button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting || undefined}
          data-clique="entrar:enviar-link"
          className={submitClass}
        >
          {isSubmitting ? "A enviar…" : "Enviar link"}
        </button>

        {backButton}
      </form>
    </AuthPage>
  );
}

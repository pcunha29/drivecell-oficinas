"use client";

import { Mail, Phone } from "lucide-react";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { currentAttribution, trackTrialFormError, trackTrialFormOpen, trackTrialFormSent } from "@/lib/analytics/events";
import { TRIAL_WHATSAPP_TEXT, whatsappUrl } from "@/lib/contact";
import {
  CHANNEL_LABEL,
  checkTrialRequest,
  isTrialChannel,
  MAX_WORKSHOP_NAME,
  TRIAL_CHANNELS,
  trialErrorText,
  type TrialChannel,
  type TrialField,
  type TrialOrigin,
} from "@/lib/trial-request";
import { keepAboveKeyboard } from "@/lib/keyboard";
import { isTouch } from "@/lib/touch";
import { cn } from "@/lib/utils";
import { useTrialRequestStore } from "@/stores/trial-request-store";
import { WhatsappIcon } from "./contact-icons";
import { ExampleLink } from "./example-link";
import { botaoDourado, campo, ligacao, ligacaoTexto, pequeno, rotulo } from "./styles";
import { TrackedContactLink } from "./tracked-contact-link";

const TIMEOUT_MS = 15_000;
const noChanges = () => () => {};
/** Altura do que fica fixo em cima: o título da janela ou o cabeçalho do site. */
const FIXED_TOP = 76;

const ICON: Record<TrialChannel, React.ReactNode> = {
  whatsapp: <WhatsappIcon />,
  chamada: <Phone className="size-6" strokeWidth={1.75} aria-hidden />,
  email: <Mail className="size-6" strokeWidth={1.75} aria-hidden />,
};

const SENT_BY: Record<TrialChannel, string> = { whatsapp: "WhatsApp", chamada: "chamada", email: "email" };

const errorText = "m-0 text-[16px] leading-[1.5] text-danger-on-dark";

type Outcome = { result: "enviado" | "envio" | "limite" } | { result: "campos"; fields: TrialField[] };

/** Envia o pedido. Só conta como enviado se o servidor o disser: há redes que respondem "ok" com uma página delas. */
async function send(payload: Record<string, unknown>): Promise<Outcome> {
  const abort = new AbortController();
  const timer = window.setTimeout(() => abort.abort(), TIMEOUT_MS);
  try {
    const response = await fetch("/api/pedido", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      signal: abort.signal,
    });
    const answer = (await response.json()) as { ok?: boolean; erro?: string; campos?: TrialField[] };
    if (response.ok && answer.ok === true) return { result: "enviado" };
    if (answer.erro === "campos" && answer.campos?.length) return { result: "campos", fields: answer.campos };
    return { result: answer.erro === "limite" ? "limite" : "envio" };
  } catch {
    return { result: "envio" };
  } finally {
    window.clearTimeout(timer);
  }
}

type Props = {
  /** Botão que abriu a janela, ou "bloco-contacto". */
  origin: TrialOrigin;
  /** Mensagem já escrita no WhatsApp, para quem prefere falar já. */
  message?: string;
  /** Dentro da janela: fecha-a. Na oficina de exemplo, é o "Continua a mexer à vontade". */
  onClose?: () => void;
  className?: string;
};

/**
 * Pedido dos dias grátis, sobre fundo azul-marinho: nome da oficina, como quer ser contactada e um só contacto.
 * Está à vista no <ContactSection> e abre numa janela nos outros botões (<DemoButton>).
 */
export function TrialForm({ origin, message = TRIAL_WHATSAPP_TEXT, onClose, className }: Props) {
  const id = useId();
  const { oficina, canal, telefone, email, sent } = useTrialRequestStore();
  const [errors, setErrors] = useState<TrialField[]>([]);
  const [failure, setFailure] = useState<"envio" | "limite" | null>(null);
  const [sending, setSending] = useState(false);
  /** Falso até o código arrancar: antes disso, um envio recarregava a página. */
  const ready = useSyncExternalStore(noChanges, () => true, () => false);
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLParagraphElement>(null);
  const failureRef = useRef<HTMLDivElement>(null);
  const opened = useRef(false);
  const justSent = useRef(false);
  const contactRef = useRef<HTMLDivElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  const stopFollowing = useRef<() => void>(undefined);

  const contactField = canal === "email" ? "email" : "telefone";
  const contact = canal === "email" ? email : telefone;
  const inExample = origin === "exemplo";

  useEffect(() => {
    // Numa rede lenta dá tempo de começar a preencher antes de o código arrancar: aproveita o que já lá está.
    const typed = formRef.current && new FormData(formRef.current);
    const name = typed?.get("oficina");
    const channel = typed?.get("canal");
    const state = useTrialRequestStore.getState();
    if (typeof name === "string" && name && !state.oficina) useTrialRequestStore.setState({ oficina: name });
    if (isTrialChannel(channel) && !state.canal) useTrialRequestStore.setState({ canal: channel });
  }, []);

  useEffect(() => {
    if (sent && justSent.current) doneRef.current?.focus();
  }, [sent]);

  useEffect(() => {
    if (failure) failureRef.current?.focus();
  }, [failure]);

  useEffect(() => () => stopFollowing.current?.(), []);

  function followKeyboard() {
    stopFollowing.current?.();
    if (isTouch() && contactRef.current && submitRef.current) {
      stopFollowing.current = keepAboveKeyboard(contactRef.current, submitRef.current, FIXED_TOP);
    }
  }

  /** A tecla "seguinte" do telemóvel, no nome, passa ao que falta preencher em vez de enviar e mostrar erros. */
  function goToNext(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter" || event.nativeEvent.isComposing || (canal && contact.trim())) return;
    event.preventDefault();
    formRef.current?.querySelector<HTMLInputElement>(canal ? '[name="contacto"]' : '[name="canal"]')?.focus();
  }

  /** No bloco de contacto não há janela para abrir: conta quando se começa a usar. Na janela, conta o <DemoButton>. */
  function countOpening() {
    if (onClose || opened.current) return;
    opened.current = true;
    trackTrialFormOpen(origin);
  }

  function change(field: TrialField, values: Partial<ReturnType<typeof useTrialRequestStore.getState>>) {
    useTrialRequestStore.setState(values);
    setErrors((current) => current.filter((error) => error !== field && (field !== "canal" || error === "oficina")));
  }

  function showErrors(fields: TrialField[]) {
    setErrors(fields);
    fields.forEach((field) => trackTrialFormError(field));
    const first = fields[0] === "telefone" || fields[0] === "email" ? "contacto" : fields[0];
    formRef.current?.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    setFailure(null);

    const trap = new FormData(event.currentTarget).get("confirmacao");
    const check = checkTrialRequest({ oficina, canal, contacto: contact });
    if (!check.ok) return showErrors(check.errors);

    setErrors([]);
    setSending(true);
    const outcome = await send({ ...check.request, confirmacao: trap, origem: origin, ...currentAttribution() });
    setSending(false);

    if (outcome.result === "enviado") {
      justSent.current = true;
      trackTrialFormSent(check.request.canal, origin);
      useTrialRequestStore.setState({ sent: check.request.canal });
    } else if (outcome.result === "campos") {
      showErrors(outcome.fields);
    } else {
      trackTrialFormError(outcome.result);
      setFailure(outcome.result);
    }
  }

  if (sent) {
    return (
      <div className={cn("border-t border-night-line pt-6 text-[18px] leading-[1.6]", !onClose && "border-b pb-6", className)}>
        <p ref={doneRef} tabIndex={-1} role="status" className="m-0 outline-none">
          <strong className="block text-[24px] leading-[1.3] font-semibold">Está feito.</strong>
          <span className="mt-2 block">Falamos contigo por {SENT_BY[sent]} em 24&nbsp;horas.</span>
        </p>
        {inExample ? (
          <button
            type="button"
            onClick={onClose}
            data-clique="formulario:continuar"
            className={cn(ligacao, "mt-3 cursor-pointer border-0 bg-transparent p-0 text-left text-current")}
          >
            Continua a mexer à vontade.
          </button>
        ) : (
          <ExampleLink origin="formulario" className={cn(ligacao, "mt-3")}>
            Enquanto esperas, mexe na oficina de exemplo.
          </ExampleLink>
        )}
      </div>
    );
  }

  const has = (field: TrialField) => errors.includes(field);
  const whatsapp = (text: string) => (
    <TrackedContactLink
      channel="whatsapp"
      origin={origin}
      href={whatsappUrl(message)}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(ligacaoTexto, "text-white")}
    >
      {text}
    </TrackedContactLink>
  );

  return (
    <form
      ref={formRef}
      // Nunca GET: o contacto não pode ir parar ao endereço da página.
      method="post"
      noValidate
      onSubmit={submit}
      onFocus={countOpening}
      className={cn("flex w-full flex-col gap-6 text-white", className)}
    >
      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-oficina`} className={rotulo}>
          Nome da oficina
        </label>
        <input
          id={`${id}-oficina`}
          name="oficina"
          type="text"
          value={oficina}
          onChange={(e) => change("oficina", { oficina: e.target.value })}
          autoComplete="organization"
          autoCapitalize="words"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="next"
          onKeyDown={goToNext}
          required
          maxLength={MAX_WORKSHOP_NAME}
          aria-invalid={has("oficina") || undefined}
          aria-describedby={has("oficina") ? `${id}-oficina-erro` : undefined}
          className={campo}
        />
        {has("oficina") && (
          <p id={`${id}-oficina-erro`} className={errorText}>
            {trialErrorText("oficina", true)}
          </p>
        )}
      </div>

      <div
        role="radiogroup"
        aria-labelledby={`${id}-canal`}
        aria-describedby={has("canal") ? `${id}-canal-erro` : undefined}
        aria-required="true"
        aria-invalid={has("canal") || undefined}
      >
        <p id={`${id}-canal`} className={cn(rotulo, "m-0 mb-2")}>
          Como preferes que te contactemos?
        </p>
        <div className="grid grid-cols-3 gap-2 md:gap-3">
          {TRIAL_CHANNELS.map((channel) => (
            <label key={channel} className="relative block cursor-pointer touch-manipulation">
              <input
                type="radio"
                name="canal"
                value={channel}
                checked={canal === channel}
                onChange={() => change("canal", { canal: channel })}
                className="peer absolute inset-0 m-0 size-full cursor-pointer appearance-none opacity-0"
              />
              <span
                className={cn(
                  "pointer-events-none flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-[8px] border px-1 text-[16px] leading-tight font-semibold transition-colors",
                  "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-accent-soft",
                  canal === channel
                    ? "border-white bg-white text-night"
                    : cn("bg-transparent text-white peer-hover:bg-night-2", has("canal") ? "border-danger-on-dark" : "border-white/60"),
                )}
              >
                {ICON[channel]}
                {CHANNEL_LABEL[channel]}
              </span>
            </label>
          ))}
        </div>
        {has("canal") && (
          <p id={`${id}-canal-erro`} className={cn(errorText, "mt-2")}>
            {trialErrorText("canal", true)}
          </p>
        )}
      </div>

      {canal && (
        <div ref={contactRef} className="flex flex-col gap-2">
          <label htmlFor={`${id}-contacto`} className={rotulo}>
            {canal === "email" ? "O teu email" : "O teu telemóvel"}
          </label>
          <input
            // Um campo por tipo: assim o telemóvel troca de teclado e de sugestões.
            key={contactField}
            id={`${id}-contacto`}
            name="contacto"
            value={contact}
            onChange={(e) => change(contactField, { [contactField]: e.target.value })}
            {...(canal === "email"
              ? { type: "email", inputMode: "email", autoComplete: "email", autoCapitalize: "none", spellCheck: false }
              : { type: "tel", inputMode: "tel", autoComplete: "tel" })}
            enterKeyHint="send"
            onFocus={followKeyboard}
            onBlur={() => stopFollowing.current?.()}
            required
            maxLength={254}
            aria-invalid={has(contactField) || undefined}
            aria-describedby={has(contactField) ? `${id}-contacto-erro` : undefined}
            className={campo}
          />
          {has(contactField) && (
            <p id={`${id}-contacto-erro`} className={errorText}>
              {trialErrorText(contactField, !contact.trim())}
            </p>
          )}
        </div>
      )}

      {/*
        Armadilha para robôs: invisível para pessoas e leitores de ecrã. O nome não se parece com nenhum dado, para o
        preenchimento automático não lhe mexer (a "empresa" da lista de interessados seria preenchida aqui).
      */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${id}-confirmacao`}>Deixa este campo vazio</label>
        <input id={`${id}-confirmacao`} name="confirmacao" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-col gap-3">
        {failure && (
          <div
            ref={failureRef}
            tabIndex={-1}
            role="alert"
            className="mb-2 border-y border-night-line py-4 text-[18px] leading-[1.5] outline-none"
          >
            <p className="m-0 text-danger-on-dark">
              {failure === "limite" ? "Recebemos muitos pedidos seguidos e este não passou." : "Não conseguimos enviar o pedido."}
            </p>
            <p className="m-0 mt-1">
              O que escreveste continua aqui. Tenta outra vez ou {whatsapp("fala connosco por WhatsApp")}.
            </p>
          </div>
        )}
        <button
          ref={submitRef}
          type="submit"
          disabled={!ready || sending}
          data-clique="formulario:enviar"
          className={cn(botaoDourado, "min-h-14 w-full touch-manipulation px-7 text-[18px]")}
        >
          {sending ? "A enviar…" : "Quero experimentar"}
        </button>
        <p className="m-0 text-[16px] leading-[1.5]">Respondemos em 24 horas. Sem cartão e sem compromisso.</p>
        <p className={cn(pequeno, "m-0 text-on-dark-2")}>
          Usamos o teu contacto só para responder a este pedido.{" "}
          <a
            href="/termos#privacidade"
            target="_blank"
            data-clique="formulario:privacidade"
            className={ligacaoTexto}
          >
            Privacidade
          </a>
        </p>
        {!failure && <p className={cn(pequeno, "m-0 text-on-dark")}>Preferes falar já? {whatsapp("Abre o WhatsApp.")}</p>}
      </div>
    </form>
  );
}

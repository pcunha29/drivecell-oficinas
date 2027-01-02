import { Mail, MessageCircle, Phone } from "lucide-react";
import { FormMessage } from "@/components/admin/form-feedback";
import { TrialRequestActions } from "@/components/admin/trial-request-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatDateTime } from "@/lib/admin/format";
import { waitingTime, type AdminTrialRequest } from "@/lib/admin/trial-requests";
import { PRICING } from "@/lib/pricing";
import { formatPhone } from "@/lib/trial-request";
import { cn } from "@/lib/utils";

const ORIGIN: Record<string, string> = {
  cabecalho: "botão do cabeçalho",
  hero: "topo da página inicial",
  precos: "preços",
  perguntas: "perguntas",
  exemplo: "oficina de exemplo",
  "bloco-contacto": "bloco de contacto",
};

const PREFERS: Record<AdminTrialRequest["canal"], string> = {
  whatsapp: "Prefere WhatsApp",
  chamada: "Prefere chamada",
  email: "Prefere email",
};

/** "Veio de instagram, campanha site-novo. Pediu em: preços." */
function sourceText({ fonte, campanha, origem }: AdminTrialRequest): string {
  const source = fonte === "direto" ? "Visita direta" : `Veio de ${fonte}`;
  return `${source}${campanha === "-" ? "" : `, campanha ${campanha}`}. Pediu em: ${ORIGIN[origem] ?? origem}.`;
}

/** Ligar, WhatsApp ou email, com o canal preferido em destaque e a mensagem começada. */
function ContactButtons({ request }: { request: AdminTrialRequest }) {
  const hello = `Olá! Daqui é a DriveCell. Recebemos o pedido dos ${PRICING.trialDays} dias grátis para a oficina ${request.oficina}.`;
  if (request.canal === "email") {
    const query = `subject=${encodeURIComponent(`${PRICING.trialDays} dias grátis da DriveCell`)}&body=${encodeURIComponent(hello)}`;
    return (
      <Button asChild>
        <a href={`mailto:${request.contacto}?${query}`}>
          <Mail aria-hidden />
          Escrever email
        </a>
      </Button>
    );
  }
  const call = (
    <Button key="chamada" asChild variant={request.canal === "chamada" ? "default" : "outline"}>
      <a href={`tel:${request.contacto}`}>
        <Phone aria-hidden />
        Ligar
      </a>
    </Button>
  );
  const whatsapp = (
    <Button key="whatsapp" asChild variant={request.canal === "whatsapp" ? "default" : "outline"}>
      <a
        href={`https://wa.me/${request.contacto.replace(/\D/g, "")}?text=${encodeURIComponent(hello)}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <MessageCircle aria-hidden />
        WhatsApp
      </a>
    </Button>
  );
  return request.canal === "chamada" ? [call, whatsapp] : [whatsapp, call];
}

type Props = {
  requests: AdminTrialRequest[];
  error: string | null;
  invented: boolean;
  /** Faltam as chaves do Telegram: ninguém é avisado quando entra um pedido. */
  alertOff: boolean;
};

/** Pedidos dos dias grátis. Em linhas e não em tabela, para se responder a partir do telemóvel. */
export function TrialRequestList({ requests, error, invented, alertOff }: Props) {
  const waiting = requests.filter((request) => !request.contacted_at).length;
  return (
    <section aria-labelledby="pedidos" className="space-y-3">
      <div>
        <h2 id="pedidos" className="text-lg font-semibold tracking-tight">
          Pedidos dos {PRICING.trialDays} dias grátis
        </h2>
        <p className="text-sm text-muted-foreground">
          {waiting === 0 ? "Nenhum pedido por contactar." : `${waiting} por contactar. Prometemos resposta em 24 horas.`}
        </p>
      </div>

      {invented && (
        <p className="rounded-md border border-border bg-muted px-4 py-3 text-sm">
          Pedidos inventados, só para veres a lista no localhost. Os contactos são os da DriveCell.
        </p>
      )}
      {alertOff && (
        <FormMessage
          state={{
            status: "error",
            message: "O aviso no Telegram está desligado: faltam TELEGRAM_BOT_TOKEN e TELEGRAM_CHAT_ID na Vercel. Até lá, vê esta lista todos os dias.",
          }}
        />
      )}
      {error && (
        <FormMessage
          state={{ status: "error", message: `${error} (Aplicaste a migração 20270102160000_pedidos_contacto.sql?)` }}
        />
      )}

      {!error && (
        <Card>
          <CardContent className="p-0">
            {requests.length === 0 ? (
              <p className="p-6 text-sm text-muted-foreground">
                Ainda ninguém pediu. Os pedidos aparecem aqui assim que alguém enviar o formulário do site.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {requests.map((request) => {
                  const wait = waitingTime(request.created_at);
                  return (
                    <li
                      key={request.id}
                      className="flex flex-col gap-4 p-4 sm:p-6 lg:flex-row lg:items-center lg:justify-between"
                    >
                      <div className={cn("min-w-0 space-y-1", request.contacted_at && "text-muted-foreground")}>
                        <h3 className="font-semibold break-words">{request.oficina}</h3>
                        <p className="break-words">
                          {PREFERS[request.canal]}:{" "}
                          <span className="whitespace-nowrap max-sm:whitespace-normal">
                            {request.canal === "email" ? request.contacto : formatPhone(request.contacto)}
                          </span>
                        </p>
                        <p
                          className={cn(
                            "text-sm",
                            !request.contacted_at && wait.late
                              ? "font-semibold text-red-700 dark:text-red-400"
                              : "text-muted-foreground",
                          )}
                        >
                          {request.contacted_at
                            ? `Contactado em ${formatDateTime(request.contacted_at)}`
                            : `${wait.text}.`}
                        </p>
                        <p className="text-sm text-muted-foreground">{sourceText(request)}</p>
                      </div>
                      <div className="flex flex-wrap gap-2 lg:shrink-0 lg:justify-end">
                        {!request.contacted_at && <ContactButtons request={request} />}
                        <TrialRequestActions id={request.id} contacted={Boolean(request.contacted_at)} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      )}
    </section>
  );
}

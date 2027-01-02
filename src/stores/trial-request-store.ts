import { create } from "zustand";
import type { TrialChannel } from "@/lib/trial-request";

type TrialRequestStore = {
  oficina: string;
  canal: TrialChannel | null;
  /** O telefone e o email ficam guardados à parte: trocar de canal não apaga o que já se escreveu. */
  telefone: string;
  email: string;
  /** Canal do pedido já enviado nesta visita. */
  sent: TrialChannel | null;
};

/**
 * O que se escreveu no formulário dos dias grátis. É o mesmo na janela e no bloco de contacto, e não se perde ao
 * fechar a janela nem quando o envio falha. Só em memória: desaparece ao recarregar a página.
 */
export const useTrialRequestStore = create<TrialRequestStore>(() => ({
  oficina: "",
  canal: null,
  telefone: "",
  email: "",
  sent: null,
}));

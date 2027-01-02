import { beforeEach, expect, it, vi } from "vitest";

const track = vi.hoisted(() => vi.fn());
vi.mock("@vercel/analytics", () => ({ track }));

import { trackDemoRequest, trackTrialFormError, trackTrialFormOpen, trackTrialFormSent } from "@/lib/analytics/events";

beforeEach(() => {
  track.mockReset();
  vi.stubGlobal("sessionStorage", {
    getItem: () => JSON.stringify({ fonte: "instagram", campanha: "site-novo" }),
  });
});

it("formulário dos dias grátis: leva só códigos, nunca o que a pessoa escreveu", () => {
  trackTrialFormOpen("cabecalho");
  trackTrialFormSent("chamada", "exemplo");
  trackTrialFormError("telefone");
  trackTrialFormError("envio");
  expect(track.mock.calls).toEqual([
    ["formulario_aberto", { origem: "cabecalho", fonte: "instagram" }],
    ["formulario_enviado", { canal: "chamada", origem: "exemplo", fonte: "instagram", campanha: "site-novo" }],
    ["formulario_erro", { campo: "telefone" }],
    ["formulario_erro", { campo: "envio" }],
  ]);
});

it("o clique direto no WhatsApp continua a contar como pedido_demonstracao", () => {
  trackDemoRequest("whatsapp", "bloco-contacto");
  expect(track.mock.calls[0]).toEqual(["pedido_demonstracao", { canal: "whatsapp", origem: "bloco-contacto", exemplo: "nao" }]);
});

it("um erro nas estatísticas nunca chega ao formulário", () => {
  track.mockImplementation(() => {
    throw new Error("bloqueado");
  });
  expect(() => {
    trackTrialFormOpen("precos");
    trackTrialFormSent("email", "precos");
    trackTrialFormError("limite");
  }).not.toThrow();
});

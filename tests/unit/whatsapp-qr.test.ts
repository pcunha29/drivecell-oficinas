import { describe, expect, it } from "vitest";
import { QR_ENCODED_URL } from "@/components/marketing/whatsapp-qr";
import { EXAMPLE_WHATSAPP_TEXT, QR_WHATSAPP_URL, TRIAL_MAILTO, TRIAL_WHATSAPP_TEXT, withContactTag } from "@/lib/contact";

describe("pedido dos dias grátis", () => {
  it("o código QR leva o número e a mensagem atuais (se falhar: scripts/qr-whatsapp.swift)", () => {
    expect(QR_ENCODED_URL).toBe(QR_WHATSAPP_URL);
  });

  it("as mensagens estão prontas a enviar, sem espaços por preencher", () => {
    for (const text of [TRIAL_WHATSAPP_TEXT, EXAMPLE_WHATSAPP_TEXT]) {
      expect(text).toContain("30 dias grátis");
      expect(text).not.toMatch(/_|…|\.\.\.|: *$/);
    }
  });

  it("o email mantém a mensagem escrita quando leva a etiqueta no assunto", () => {
    const params = new URLSearchParams(withContactTag(TRIAL_MAILTO, "Google, preços").split("?")[1]);
    expect(params.get("subject")).toBe("30 dias grátis da DriveCell (Google, preços)");
    expect(params.get("body")).toBe(TRIAL_WHATSAPP_TEXT);
  });
});

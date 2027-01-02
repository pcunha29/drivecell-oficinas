import { describe, expect, it } from "vitest";
import { scrollToShowBoth } from "@/lib/keyboard";

describe("campo e botão acima do teclado do telemóvel", () => {
  it("não mexe se o botão já se vê", () => {
    expect(scrollToShowBoth({ fieldTop: 300, buttonBottom: 400, top: 80, bottom: 450 })).toBe(0);
  });
  it("sobe só o que falta ao botão", () => {
    expect(scrollToShowBoth({ fieldTop: 390, buttonBottom: 560, top: 80, bottom: 450 })).toBe(110);
  });
  it("num ecrã baixo, nunca esconde o campo onde se escreve", () => {
    expect(scrollToShowBoth({ fieldTop: 140, buttonBottom: 560, top: 80, bottom: 250 })).toBe(60);
    expect(scrollToShowBoth({ fieldTop: 60, buttonBottom: 560, top: 80, bottom: 250 })).toBe(0);
  });
});

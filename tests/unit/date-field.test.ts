import { describe, expect, it } from "vitest";
import { formatDateField } from "@/lib/date-field";

const TODAY = "2026-12-30"; // quarta-feira

describe("formatDateField", () => {
  it("diz hoje e amanhã, mesmo quando muda o ano", () => {
    expect(formatDateField("date", "2026-12-30", TODAY)).toBe("Hoje, 30 dez");
    expect(formatDateField("date", "2026-12-31", TODAY)).toBe("Amanhã, 31 dez");
    expect(formatDateField("date", "2027-01-01", "2026-12-31")).toBe("Amanhã, 1 jan");
  });

  it("mostra o dia da semana no ano em curso e o ano nos outros", () => {
    expect(formatDateField("date", "2026-12-28", TODAY)).toBe("Seg, 28 dez");
    expect(formatDateField("date", "2027-01-06", TODAY)).toBe("6 jan 2027");
  });

  it("junta a hora na entrada e na saída", () => {
    expect(formatDateField("datetime-local", "2026-12-30T09:05", TODAY)).toBe("Hoje, 30 dez, 09:05");
  });

  it("mostra só horas e minutos", () => {
    expect(formatDateField("time", "09:30", TODAY)).toBe("09:30");
    expect(formatDateField("time", "09:30:00", TODAY)).toBe("09:30");
  });

  it("fica vazio sem valor ou com um valor incompleto", () => {
    for (const type of ["date", "time", "datetime-local"] as const) {
      expect(formatDateField(type, "", TODAY)).toBe("");
      expect(formatDateField(type, "2026-", TODAY)).toBe("");
    }
  });
});

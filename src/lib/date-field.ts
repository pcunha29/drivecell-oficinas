import { addDays, todayKey } from "@/lib/calendar";

/** Campos de data e hora da app (os três tipos nativos do browser). */
export type DateFieldType = "date" | "time" | "datetime-local";

const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

function dayLabel(day: string, today: string): string {
  const [year, month, date] = day.split("-").map(Number);
  const short = `${date} ${MONTHS[month - 1]}`;
  if (day === today) return `Hoje, ${short}`;
  if (day === addDays(today, 1)) return `Amanhã, ${short}`;
  if (year !== Number(today.slice(0, 4))) return `${short} ${year}`;
  return `${WEEKDAYS[new Date(Date.UTC(year, month - 1, date)).getUTCDay()]}, ${short}`;
}

/**
 * O valor do campo como se lê numa oficina: "Amanhã, 31 dez", "Qua, 6 jan", "09:30".
 * Devolve "" quando está vazio ou incompleto. O valor guardado não muda.
 */
export function formatDateField(type: DateFieldType, value: string, today: string = todayKey()): string {
  if (type === "time") return /^\d{2}:\d{2}/.test(value) ? value.slice(0, 5) : "";
  const match = /^(\d{4}-\d{2}-\d{2})(?:T(\d{2}:\d{2}))?/.exec(value);
  if (!match) return "";
  const [, day, time] = match;
  return type === "datetime-local" && time ? `${dayLabel(day, today)}, ${time}` : dayLabel(day, today);
}

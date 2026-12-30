/** Format amount in euros (Portugal). */
export function formatEuro(value: number): string {
  return new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/** "Renault Clio (2019)"; sem o que faltar, porque marca, modelo e ano podem ainda não estar na ficha. */
export function vehicleName({ make, model, year }: { make: string; model: string; year?: number }): string {
  return [make, model, year ? `(${year})` : ""].filter(Boolean).join(" ");
}

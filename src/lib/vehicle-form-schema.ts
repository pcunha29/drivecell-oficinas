import { z } from "zod";

export const vehicleFormSchema = z.object({
  customerId: z.string().min(1, "Escolhe um cliente"),
  plate: z.string().min(1, "Matrícula obrigatória"),
  /** Marca, modelo e ano opcionais: a ordem e a importação já criam viaturas só com a matrícula. */
  make: z.string().default(""),
  model: z.string().default(""),
  /** Vazio fica 0, que na base de dados é "sem ano". */
  year: z.coerce
    .number()
    .refine((y) => y === 0 || (y >= 1900 && y <= 2100), "Escreve o ano com 4 algarismos"),
});

export type VehicleFormValues = z.input<typeof vehicleFormSchema>;

import { z } from "zod";
import { NEW_RECORD } from "@/lib/order-customer";

export const serviceItemSchema = z.object({
  description: z.string(),
  quantity: z.coerce.number().min(0.01, "A quantidade tem de ser maior que 0"),
  unitPrice: z.coerce.number().min(0, "O preço não pode ser negativo"),
  /** Custo unitário opcional: vazio = não registado. */
  unitCost: z.preprocess(
    (v) =>
      v === "" || v === null || v === undefined || (typeof v === "number" && Number.isNaN(v))
        ? null
        : v,
    z.coerce.number().min(0, "O custo não pode ser negativo").nullable(),
  ).optional(),
});

export const orderFormSchema = z
  .object({
    vehicleId: z.string().min(1, "Escolhe uma viatura"),
    customerId: z.string().min(1, "Escolhe um cliente"),
    /** Só contam quando o cliente ou a viatura são NEW_RECORD; senão ficam guardados, sem validar. */
    newCustomer: z
      .object({ name: z.string().default(""), phone: z.string().default("") })
      .optional(),
    newVehicle: z
      .object({
        plate: z.string().default(""),
        make: z.string().default(""),
        model: z.string().default(""),
        /** Id da viatura já existente que passa para este cliente («Mudou de dono»). */
        movedId: z.string().default(""),
      })
      .optional(),
    status: z.enum(["waiting", "in_progress", "done", "delivered"]),
    description: z.string().min(1, "Descrição obrigatória"),
    notes: z.string().optional().default(""),
    paid: z.boolean().default(false),
    items: z.array(serviceItemSchema).default([]),
    /** Entrada e saída da viatura, como "AAAA-MM-DDTHH:mm" (hora local) ou "" (automático). */
    checkedInAt: z.string().optional().default(""),
    checkedOutAt: z.string().optional().default(""),
    /** Chegada prevista: "AAAA-MM-DD" e "HH:MM" (opcional), ou "". */
    expectedOn: z.string().optional().default(""),
    expectedTime: z.string().optional().default(""),
  })
  .refine((v) => v.customerId !== NEW_RECORD || Boolean(v.newCustomer?.name.trim()), {
    path: ["newCustomer", "name"],
    message: "Escreve o nome do cliente",
  })
  .refine((v) => v.vehicleId !== NEW_RECORD || Boolean(v.newVehicle?.plate.trim()), {
    path: ["newVehicle", "plate"],
    message: "Escreve a matrícula",
  })
  .refine((v) => !v.expectedTime || Boolean(v.expectedOn), {
    path: ["expectedOn"],
    message: "Escolhe o dia para a hora prevista.",
  })
  .refine(
    (v) =>
      v.status !== "delivered" ||
      !v.checkedInAt ||
      !v.checkedOutAt ||
      v.checkedOutAt >= v.checkedInAt,
    { path: ["checkedOutAt"], message: "A saída não pode ser antes da entrada." },
  );

export type OrderFormValues = z.input<typeof orderFormSchema>;

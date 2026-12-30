"use client";

import type { FieldErrors, UseFormRegister, UseFormSetValue, UseFormWatch } from "react-hook-form";
import { DateTimeField } from "@/components/ui/date-time-field";
import { Label } from "@/components/ui/label";
import { addDays, todayKey } from "@/lib/calendar";
import type { OrderFormValues } from "@/lib/order-form-schema";

type ExpectedArrivalFieldsProps = {
  register: UseFormRegister<OrderFormValues>;
  watch: UseFormWatch<OrderFormValues>;
  setValue: UseFormSetValue<OrderFormValues>;
  errors: FieldErrors<OrderFormValues>;
  /** O carro já entrou (a data prevista fica só como registo). */
  arrived: boolean;
  /** Conta em só-leitura: sem atalhos. */
  readOnly: boolean;
};

/** «Chegada prevista» da ordem (dia + hora opcional). Só aparece com as Marcações ligadas. */
export function ExpectedArrivalFields({
  register,
  watch,
  setValue,
  errors,
  arrived,
  readOnly,
}: ExpectedArrivalFieldsProps) {
  const day = watch("expectedOn") ?? "";
  const time = watch("expectedTime") ?? "";
  const dayField = register("expectedOn");

  return (
    <fieldset className="grid min-w-0 gap-2">
      <legend className="mb-2 text-sm font-medium leading-none">Chegada prevista</legend>
      <div className="grid grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] gap-3 sm:max-w-sm">
        <div className="min-w-0">
          <Label htmlFor="expectedOn" className="sr-only">
            Dia previsto
          </Label>
          <DateTimeField
            id="expectedOn"
            type="date"
            current={day}
            aria-invalid={errors.expectedOn ? true : undefined}
            aria-describedby="expectedOn-hint"
            {...dayField}
            onChange={(e) => {
              void dayField.onChange(e);
              // Sem dia, a hora não serve para nada e impedia de guardar.
              if (!e.target.value && time) setValue("expectedTime", "", { shouldDirty: true });
            }}
          />
        </div>
        <div className="min-w-0">
          <Label htmlFor="expectedTime" className="sr-only">
            Hora prevista (opcional)
          </Label>
          <DateTimeField
            id="expectedTime"
            type="time"
            step={300}
            current={time}
            // Continua editável se já tiver hora, para nunca prender um valor antigo.
            disabled={!day && !time}
            aria-describedby="expectedOn-hint"
            {...register("expectedTime")}
          />
        </div>
      </div>
      {!day && !arrived && !readOnly && (
        <div className="flex gap-2">
          {(
            [
              ["Hoje", 0],
              ["Amanhã", 1],
            ] as const
          ).map(([label, offset]) => (
            <button
              key={label}
              type="button"
              onClick={() =>
                setValue("expectedOn", addDays(todayKey(), offset), {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
              data-medir="ordem:chegada_rapida"
              className="min-h-9 touch-manipulation rounded-full border border-border px-4 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {errors.expectedOn ? (
        <p id="expectedOn-hint" className="text-sm text-red-600 dark:text-red-400">
          {errors.expectedOn.message}
        </p>
      ) : (
        <p id="expectedOn-hint" className="text-xs text-muted-foreground">
          {arrived ? "O carro já entrou." : "Aparece nas Marcações. A hora é opcional."}
        </p>
      )}
    </fieldset>
  );
}

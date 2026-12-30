"use client";

import * as React from "react";
import { CalendarDays, Clock, X } from "lucide-react";
import { Input, type InputProps } from "@/components/ui/input";
import { formatDateField, type DateFieldType } from "@/lib/date-field";
import { cn } from "@/lib/utils";

const PLACEHOLDER: Record<DateFieldType, string> = {
  date: "Escolher dia",
  time: "Hora",
  "datetime-local": "Escolher dia e hora",
};

type DateTimeFieldProps = Omit<InputProps, "type" | "value" | "defaultValue" | "placeholder"> & {
  type: DateFieldType;
  /** Valor atual (o do formulário), para o mostrar em português. */
  current: string;
  placeholder?: string;
  /** Campo obrigatório: sem X para limpar. */
  required?: boolean;
};

/**
 * Data e hora. Com rato é o campo normal do browser. Com o dedo, o campo nativo fica transparente por cima
 * de uma caixa nossa: tocar abre a roda ou o calendário do telemóvel, mas o que se lê é "Amanhã, 31 dez",
 * vazio diz o que falta escolher, e há um X para limpar. O campo nativo do iPhone, à vista, aparece em
 * branco quando está vazio e tem uma largura mínima que empurrava a janela para o lado.
 */
const DateTimeField = React.forwardRef<HTMLInputElement, DateTimeFieldProps>(
  ({ type, current, placeholder = PLACEHOLDER[type], required = false, className, disabled, "aria-invalid": invalid, ...props }, ref) => {
    const input = React.useRef<HTMLInputElement | null>(null);
    const text = formatDateField(type, current);
    const Icon = type === "time" ? Clock : CalendarDays;

    /** Como se a pessoa apagasse o campo: o formulário recebe o evento de sempre. */
    const clear = () => {
      const el = input.current;
      if (!el) return;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(el, "");
      el.dispatchEvent(new Event("input", { bubbles: true }));
    };

    return (
      <div className={cn("group relative min-w-0", className)}>
        <Input
          ref={(el) => {
            input.current = el;
            if (typeof ref === "function") ref(el);
            else if (ref) ref.current = el;
          }}
          type={type}
          disabled={disabled}
          aria-invalid={invalid}
          aria-required={required || undefined}
          className="peer pointer-coarse:absolute pointer-coarse:inset-0 pointer-coarse:z-[1] pointer-coarse:h-full pointer-coarse:cursor-pointer pointer-coarse:opacity-0!"
          {...props}
        />
        <div
          aria-hidden
          className={cn(
            "hidden h-11 items-center rounded-md border border-input bg-background pl-3 text-base ring-offset-background pointer-coarse:flex",
            "peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-disabled:opacity-50",
            invalid && "border-destructive",
          )}
        >
          <span className={cn("min-w-0 flex-1 truncate tabular-nums", !text && "text-muted-foreground")}>
            {text || placeholder}
          </span>
          <span className="flex w-11 shrink-0 justify-center text-muted-foreground">
            {(!text || disabled || required) && <Icon className="size-4" />}
          </span>
        </div>
        {text && !disabled && !required && (
          <button
            type="button"
            onClick={clear}
            aria-label="Limpar"
            className="absolute inset-y-0 right-0 z-[2] hidden w-11 touch-manipulation items-center justify-center rounded-md text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring group-has-[:disabled]:hidden! pointer-coarse:flex"
          >
            <X className="size-4" aria-hidden />
          </button>
        )}
      </div>
    );
  },
);
DateTimeField.displayName = "DateTimeField";

export { DateTimeField };

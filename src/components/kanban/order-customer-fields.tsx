"use client";

import { useMemo } from "react";
import type { UseFormReturn } from "react-hook-form";
import { Check, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { vehicleName } from "@/lib/format";
import {
  NEW_RECORD,
  customerOptions,
  findSameCustomers,
  findVehicleByPlate,
  vehicleForCustomer,
} from "@/lib/order-customer";
import type { OrderFormValues } from "@/lib/order-form-schema";
import { isTouch } from "@/lib/touch";
import { cn } from "@/lib/utils";
import { useCustomerStore } from "@/stores/customer-store";
import { useVehicleStore } from "@/stores/vehicle-store";

const sectionTitle = "text-base font-semibold";

type OrderCustomerFieldsProps = {
  form: UseFormReturn<OrderFormValues>;
  /** Ordem nova, numa conta que pode escrever: dá para criar aqui o cliente e a viatura. */
  canCreate: boolean;
};

/**
 * Cliente e viatura da ordem: escolhem-se da lista ou, se forem novos, escrevem-se aqui e ficam guardados com a
 * ordem. Trocar entre os dois não apaga o que já se escreveu.
 */
export function OrderCustomerFields({ form, canCreate }: OrderCustomerFieldsProps) {
  const { register, watch, setValue, setFocus, clearErrors, formState } = form;
  const { errors } = formState;
  const customers = useCustomerStore((s) => s.customers);
  const vehicles = useVehicleStore((s) => s.vehicles);

  const customerId = watch("customerId");
  const vehicleId = watch("vehicleId");
  const typedName = watch("newCustomer.name") ?? "";
  const typedPhone = watch("newCustomer.phone") ?? "";
  const typedPlate = watch("newVehicle.plate") ?? "";
  const movedId = watch("newVehicle.movedId");

  const options = useMemo(() => customerOptions(customers), [customers]);
  const ownVehicles = vehicles.filter((v) => v.customerId === customerId);
  const newCustomer = customerId === NEW_RECORD;
  const newVehicle = vehicleId === NEW_RECORD;
  const same = newCustomer ? findSameCustomers(customers, { name: typedName, phone: typedPhone }) : [];
  const known = newVehicle ? findVehicleByPlate(vehicles, typedPlate) : undefined;

  const choose = (customer: string, vehicle: string, focus?: "customerId" | "vehicleId" | "newCustomer.name" | "newVehicle.plate") => {
    setValue("customerId", customer, { shouldDirty: true });
    setValue("vehicleId", vehicle, { shouldDirty: true });
    // «Mudou de dono» foi dito para o cliente anterior.
    setValue("newVehicle.movedId", "");
    clearErrors(["customerId", "vehicleId", "newCustomer", "newVehicle"]);
    // Com o dedo não se põe o cursor em lado nenhum: abria logo a lista ou o teclado do telemóvel.
    if (focus && !isTouch()) requestAnimationFrame(() => setFocus(focus));
  };

  // Uma viatura nova já começada continua, mesmo que só depois se escolha ou troque o cliente.
  const keepNew = newVehicle && (typedPlate.trim() !== "" || !customerId);
  const chooseCustomer = (id: string, focus?: "customerId" | "newCustomer.name") =>
    choose(id, vehicleForCustomer(vehicles, id, { canCreate, keepNew }), focus);

  const customerField = register("customerId");
  // No computador as duas colunas ficam lado a lado: a altura do botão mantém os campos alinhados.
  const header = cn("flex items-center justify-between gap-3", canCreate && "sm:min-h-11");

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div role="group" aria-labelledby="order-customer" className="flex flex-col gap-4">
        <div className="grid gap-2">
          <div className={header}>
            <Label id="order-customer" htmlFor={newCustomer ? undefined : "customerId"} className={newCustomer ? sectionTitle : undefined}>
              {newCustomer ? "Novo cliente" : "Cliente"}
            </Label>
            {canCreate && customers.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                data-medir={newCustomer ? "ordem:voltou_a_lista" : "ordem:novo_cliente"}
                onClick={() => (newCustomer ? chooseCustomer("", "customerId") : chooseCustomer(NEW_RECORD, "newCustomer.name"))}
              >
                {newCustomer ? "Escolher da lista" : <><Plus />Novo cliente</>}
              </Button>
            )}
          </div>
          {!newCustomer && (
            <Select
              id="customerId"
              aria-invalid={errors.customerId ? true : undefined}
              {...customerField}
              value={customerId}
              onChange={(e) => {
                void customerField.onChange(e);
                chooseCustomer(e.target.value);
              }}
            >
              <option value="">Escolher…</option>
              {options.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </Select>
          )}
          <FieldError message={errors.customerId?.message} />
        </div>

        {newCustomer && (
          <>
            <div className="grid gap-2">
              <Label htmlFor="newCustomer.name">Nome</Label>
              <Input
                id="newCustomer.name"
                maxLength={120}
                autoCapitalize="words"
                autoComplete="off"
                aria-invalid={errors.newCustomer?.name ? true : undefined}
                aria-describedby="newCustomer.name-error"
                {...register("newCustomer.name")}
              />
              <FieldError id="newCustomer.name-error" message={errors.newCustomer?.name?.message} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="newCustomer.phone">Telefone (opcional)</Label>
              <Input
                id="newCustomer.phone"
                type="tel"
                maxLength={40}
                autoComplete="off"
                placeholder="912 345 678"
                {...register("newCustomer.phone")}
              />
            </div>
          </>
        )}
        <div aria-live="polite" className="flex flex-col gap-3 empty:-mt-4">
          {same.slice(0, 3).map(({ customer, samePhone }) => (
            <div key={customer.id} className="grid justify-items-start gap-2">
              <p id={`same-${customer.id}`} className="m-0 text-sm">
                {samePhone
                  ? `Este telefone é de ${customer.name}.`
                  : `Já tens ${customer.name} na lista${customer.phone ? ` (${customer.phone.replaceAll(" ", "\u00A0")})` : ""}.`}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-describedby={`same-${customer.id}`}
                data-medir="ordem:usou_cliente_repetido"
                onClick={() => chooseCustomer(customer.id, "customerId")}
              >
                Usar este cliente
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* No telemóvel, a viatura nova fica por baixo do cliente escolhido: a linha mostra onde começa. */}
      {newVehicle && !newCustomer && <Separator className="sm:hidden" />}

      <div role="group" aria-labelledby="order-vehicle" className="flex flex-col gap-4">
        <div className="grid gap-2">
          <div className={header}>
            <Label id="order-vehicle" htmlFor={newVehicle ? undefined : "vehicleId"} className={newVehicle ? sectionTitle : undefined}>
              {newVehicle ? "Nova viatura" : "Viatura"}
            </Label>
            {/* Um cliente novo, ou ainda sem carros na ficha, não tem lista a que voltar. */}
            {canCreate && (ownVehicles.length > 0 || !customerId) && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                data-medir={newVehicle ? "ordem:voltou_a_lista" : "ordem:nova_viatura"}
                onClick={() =>
                  newVehicle ? choose(customerId, "", "vehicleId") : choose(customerId, NEW_RECORD, "newVehicle.plate")
                }
              >
                {newVehicle ? "Escolher da lista" : <><Plus />Nova viatura</>}
              </Button>
            )}
          </div>
          {!newVehicle && (
            <Select
              id="vehicleId"
              aria-invalid={errors.vehicleId ? true : undefined}
              {...register("vehicleId")}
              // Controlado: a lista mostra sempre o que vai ficar gravado.
              value={vehicleId}
            >
              <option value="">{customerId ? "Escolher…" : "Escolhe primeiro o cliente"}</option>
              {ownVehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {[v.plate, vehicleName(v)].filter(Boolean).join(" - ")}
                </option>
              ))}
            </Select>
          )}
          <FieldError message={errors.vehicleId?.message} />
        </div>

        {newVehicle && (
          <>
            <div className="flex flex-col gap-2">
              <Label htmlFor="newVehicle.plate">Matrícula</Label>
              <Input
                id="newVehicle.plate"
                placeholder="AA-00-AA"
                maxLength={20}
                autoCapitalize="characters"
                autoComplete="off"
                spellCheck={false}
                className="uppercase placeholder:normal-case"
                aria-invalid={errors.newVehicle?.plate ? true : undefined}
                aria-describedby="newVehicle.plate-error"
                {...register("newVehicle.plate")}
              />
              <FieldError id="newVehicle.plate-error" message={errors.newVehicle?.plate?.message} />
              <div aria-live="polite" className="flex flex-col gap-2 empty:-mt-2">
                {known && known.customerId === customerId && (
                  <p className="m-0 text-sm">Este carro já está na ficha deste cliente. A ordem fica com ele.</p>
                )}
                {known && known.customerId !== customerId && (
                  <KnownVehicle
                    owner={customers.find((c) => c.id === known.customerId)?.name ?? "outro cliente"}
                    vehicle={vehicleName(known)}
                    moved={movedId === known.id}
                    onUse={() => choose(known.customerId, known.id, "customerId")}
                    // Sem cliente escolhido, ainda não há novo dono.
                    onMove={
                      customerId
                        ? (moved) => {
                            setValue("newVehicle.movedId", moved ? known.id : "", { shouldDirty: true });
                            clearErrors("newVehicle");
                          }
                        : undefined
                    }
                  />
                )}
              </div>
            </div>
            {!known && (
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-2">
                  <Label htmlFor="newVehicle.make">Marca (opcional)</Label>
                  <Input id="newVehicle.make" maxLength={60} autoCapitalize="words" autoComplete="off" {...register("newVehicle.make")} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="newVehicle.model">Modelo (opcional)</Label>
                  <Input id="newVehicle.model" maxLength={60} autoCapitalize="words" autoComplete="off" {...register("newVehicle.model")} />
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {newVehicle && !known && (
        <p className={cn("m-0 text-xs text-muted-foreground", newCustomer ? "sm:col-span-2" : "sm:col-start-2")}>
          {newCustomer ? "O cliente e a viatura ficam guardados com a ordem." : "A viatura fica guardada com a ordem."}
        </p>
      )}

      {/* Acaba aqui o que é da ficha nova; daqui para baixo é a ordem. */}
      {newVehicle && <Separator className="sm:col-span-2" />}
    </div>
  );
}

function FieldError({ id, message }: { id?: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="m-0 text-sm text-red-600 dark:text-red-400">
      {message}
    </p>
  );
}

type KnownVehicleProps = {
  owner: string;
  vehicle: string;
  /** Escolheu «Mudou de dono». */
  moved: boolean;
  onUse: () => void;
  onMove?: (moved: boolean) => void;
};

/** A matrícula já existe na ficha de outro cliente. */
function KnownVehicle({ owner, vehicle, moved, onUse, onMove }: KnownVehicleProps) {
  return (
    <>
      <p className="m-0 text-sm">
        {moved
          ? `Este carro passa da ficha de ${owner} para a deste cliente quando criares a ordem.`
          : `Este carro está na ficha de ${owner}${vehicle ? `: ${vehicle}` : ""}.`}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" data-medir="ordem:usou_viatura_repetida" onClick={onUse}>
          Usar essa ficha
        </Button>
        {onMove && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-pressed={moved}
            data-medir="ordem:mudou_de_dono"
            onClick={() => onMove(!moved)}
          >
            {moved && <Check />}
            Mudou de dono
          </Button>
        )}
      </div>
    </>
  );
}

import { normalizePlate } from "@/lib/import/customers-csv";
import type { OrderFormValues } from "@/lib/order-form-schema";
import type { Customer, Vehicle } from "@/types";

/** Cliente e viatura da ordem, quando ainda não estão na lista e são criados com ela. */

/** No lugar do id, em `customerId` e `vehicleId`: ainda não existe, cria-se ao guardar a ordem. */
export const NEW_RECORD = "novo";

const phoneKey = (phone: string) => phone.replace(/\D/g, "").replace(/^(00)?351(?=\d{9}$)/, "");
const plateKey = (plate: string) => plate.toUpperCase().replace(/[^A-Z0-9]/g, "");
const nameKey = (name: string) =>
  name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

/** A viatura com esta matrícula, escrita com ou sem traços e espaços. */
export function findVehicleByPlate(vehicles: Vehicle[], plate: string): Vehicle | undefined {
  const key = plateKey(plate);
  return key ? vehicles.find((v) => plateKey(v.plate) === key) : undefined;
}

/** Clientes com o mesmo telefone ou o mesmo nome; os do telefone primeiro, porque é o mais certo. */
export function findSameCustomers(
  customers: Customer[],
  typed: { name: string; phone: string },
): { customer: Customer; samePhone: boolean }[] {
  const phone = phoneKey(typed.phone);
  const name = nameKey(typed.name);
  return customers
    .map((customer) => ({ customer, samePhone: phone !== "" && phoneKey(customer.phone) === phone }))
    .filter(({ customer, samePhone }) => samePhone || (name !== "" && nameKey(customer.name) === name))
    .sort((a, b) => Number(b.samePhone) - Number(a.samePhone));
}

/** Lista por ordem alfabética; nomes repetidos levam o telefone, para se distinguirem. */
export function customerOptions(customers: Customer[]): { id: string; label: string }[] {
  const count = new Map<string, number>();
  for (const c of customers) count.set(nameKey(c.name), (count.get(nameKey(c.name)) ?? 0) + 1);
  return [...customers]
    .sort((a, b) => a.name.localeCompare(b.name, "pt"))
    .map((c) => ({
      id: c.id,
      label: c.phone && (count.get(nameKey(c.name)) ?? 0) > 1 ? `${c.name} (${c.phone})` : c.name,
    }));
}

/**
 * O que fica em "Viatura" ao mudar de cliente. Nunca se escolhe um carro sozinho, nem quando só há um: fica por
 * escolher, ou continua a viatura nova que já se estava a escrever. Sem carros na ficha, não há lista: escreve-se um.
 */
export function vehicleForCustomer(
  vehicles: Vehicle[],
  customerId: string,
  { canCreate, keepNew }: { canCreate: boolean; keepNew: boolean },
): string {
  if (!canCreate) return "";
  if (keepNew || customerId === NEW_RECORD) return NEW_RECORD;
  return customerId && !vehicles.some((v) => v.customerId === customerId) ? NEW_RECORD : "";
}

/** A matrícula escrita é de um carro doutro cliente e falta dizer se mudou de dono. */
export function hasPlateConflict(
  { customerId, vehicleId, newVehicle }: Pick<OrderFormValues, "customerId" | "vehicleId" | "newVehicle">,
  vehicles: Vehicle[],
): boolean {
  if (vehicleId !== NEW_RECORD) return false;
  const known = findVehicleByPlate(vehicles, newVehicle?.plate ?? "");
  return Boolean(known && known.customerId !== customerId && known.id !== newVehicle?.movedId);
}

type Actions = {
  addCustomer: (input: Omit<Customer, "id" | "slug">) => Promise<Customer>;
  addVehicle: (input: Omit<Vehicle, "id">) => Promise<Vehicle>;
  updateVehicle: (id: string, updates: { customerId: string }) => Promise<Vehicle>;
  /** Chamado logo a seguir a cada gravação: ao tentar outra vez, continua-se daqui e nada se repete. */
  onSaved: (field: "customerId" | "vehicleId", id: string) => void;
};

/** Falhou a criar o cliente ou a viatura; a mensagem pode ser mostrada tal como está. */
export class OrderCustomerError extends Error {}

/** Cria o que for novo e devolve os ids para a ordem. Antes, confirmar que não há `hasPlateConflict`. */
export async function saveOrderCustomer(
  values: Pick<OrderFormValues, "customerId" | "vehicleId" | "newCustomer" | "newVehicle">,
  vehicles: Vehicle[],
  { addCustomer, addVehicle, updateVehicle, onSaved }: Actions,
): Promise<{ customerId: string; vehicleId: string }> {
  let { customerId, vehicleId } = values;
  const isNewCustomer = customerId === NEW_RECORD;

  if (isNewCustomer) {
    const { name = "", phone = "" } = values.newCustomer ?? {};
    try {
      customerId = (await addCustomer({ name: name.trim(), phone: phone.trim(), email: "", notes: "" })).id;
    } catch {
      throw new OrderCustomerError("Não foi possível guardar o cliente. Tenta outra vez.");
    }
    onSaved("customerId", customerId);
  }

  if (vehicleId === NEW_RECORD) {
    const { plate = "", make = "", model = "" } = values.newVehicle ?? {};
    const known = findVehicleByPlate(vehicles, plate);
    try {
      if (!known) {
        // Sem ano: preenche-se na ficha. O ano atual por omissão passava por verdadeiro.
        const input = { customerId, plate: normalizePlate(plate), make: make.trim(), model: model.trim(), year: 0 };
        vehicleId = (await addVehicle(input)).id;
      } else {
        // O carro já existe: ou é deste cliente, ou mudou de dono (as ordens antigas não mudam).
        if (known.customerId !== customerId) await updateVehicle(known.id, { customerId });
        vehicleId = known.id;
      }
    } catch {
      throw new OrderCustomerError(
        isNewCustomer
          ? "O cliente ficou guardado, mas a viatura não. Tenta outra vez."
          : "Não foi possível guardar a viatura. Tenta outra vez.",
      );
    }
    onSaved("vehicleId", vehicleId);
  }

  return { customerId, vehicleId };
}

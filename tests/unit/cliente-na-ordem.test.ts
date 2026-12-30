import { describe, expect, it, vi } from "vitest";
import { customerFormSchema } from "@/lib/customer-form-schema";
import { vehicleName } from "@/lib/format";
import {
  NEW_RECORD,
  OrderCustomerError,
  customerOptions,
  findSameCustomers,
  findVehicleByPlate,
  hasPlateConflict,
  saveOrderCustomer,
  vehicleForCustomer,
} from "@/lib/order-customer";
import { orderFormSchema } from "@/lib/order-form-schema";
import { vehicleToRow } from "@/lib/supabase/mappers";
import { vehicleFormSchema } from "@/lib/vehicle-form-schema";
import type { Customer, Vehicle } from "@/types";

const customer = (id: string, name: string, phone = ""): Customer => ({ id, slug: `c-${id}`, name, phone, email: "", notes: "" });
const vehicle = (id: string, customerId: string, plate: string): Vehicle => ({ id, customerId, plate, make: "Opel", model: "Corsa", year: 2014 });

const customers = [customer("1", "Rui Batista", "927 999 000"), customer("2", "Ana Silva", "912 345 678"), customer("3", "Inês Rocha")];
const vehicles = [vehicle("v1", "1", "20-UV-31"), vehicle("v2", "1", "AA-11-BB")];

describe("cliente e viatura que já existem", () => {
  it.each(["20-UV-31", "20uv31", " 20 uv 31 ", "20.UV.31"])("reconhece a matrícula escrita %s", (plate) => {
    expect(findVehicleByPlate(vehicles, plate)?.id).toBe("v1");
  });

  it("matrícula vazia ou diferente não é de ninguém", () => {
    expect(findVehicleByPlate([vehicle("v", "1", "")], "")).toBeUndefined();
    expect(findVehicleByPlate(vehicles, "20-UV-3")).toBeUndefined();
  });

  it.each(["912345678", "+351 912 345 678", "00351912345678"])("reconhece o telefone %s", (phone) => {
    expect(findSameCustomers(customers, { name: "Outra pessoa", phone })).toEqual([{ customer: customers[1], samePhone: true }]);
  });

  it("reconhece o nome sem acentos nem maiúsculas, com o telefone igual em primeiro", () => {
    expect(findSameCustomers(customers, { name: " ines  rocha", phone: "" }).map((s) => s.customer.id)).toEqual(["3"]);
    expect(findSameCustomers(customers, { name: "Rui Batista", phone: "912 345 678" }).map((s) => [s.customer.id, s.samePhone])).toEqual([
      ["2", true],
      ["1", false],
    ]);
  });

  it("campos vazios não avisam, mesmo com clientes sem telefone", () => {
    expect(findSameCustomers(customers, { name: "", phone: "" })).toEqual([]);
    expect(findSameCustomers(customers, { name: "Zé", phone: "" })).toEqual([]);
  });

  it("lista por ordem alfabética, com o telefone nos nomes repetidos", () => {
    expect(customerOptions([...customers, customer("4", "ana silva", "961 000 000")]).map((o) => o.label)).toEqual([
      "ana silva (961 000 000)",
      "Ana Silva (912 345 678)",
      "Inês Rocha",
      "Rui Batista",
    ]);
  });
});

describe("viatura ao escolher um cliente", () => {
  const pick = (id: string, { canCreate = true, keepNew = false } = {}) => vehicleForCustomer(vehicles, id, { canCreate, keepNew });

  it("nunca escolhe um carro sozinho, nem quando o cliente só tem um", () => {
    expect(pick("1")).toBe("");
    expect(vehicleForCustomer([vehicles[0]], "1", { canCreate: true, keepNew: false })).toBe("");
    expect(pick("")).toBe("");
  });

  it("sem carros na ficha, ou com um cliente novo, escreve-se um; o que já estava começado não se perde", () => {
    expect(pick("2")).toBe(NEW_RECORD);
    expect(pick(NEW_RECORD)).toBe(NEW_RECORD);
    expect(pick("1", { keepNew: true })).toBe(NEW_RECORD);
    expect(pick("", { keepNew: true })).toBe(NEW_RECORD);
  });

  it("ao editar, ou só de leitura, nunca propõe criar", () => {
    expect(pick("2", { canCreate: false })).toBe("");
    expect(pick("1", { canCreate: false, keepNew: true })).toBe("");
  });

  it("a viatura é obrigatória", () => {
    const parsed = orderFormSchema.safeParse({ customerId: "1", vehicleId: "", status: "waiting", description: "Revisão" });
    expect(parsed.error?.issues.map((i) => [i.path.join("."), i.message])).toEqual([["vehicleId", "Escolhe uma viatura"]]);
  });

  it("matrícula de outro cliente tem de ser esclarecida; a do próprio não", () => {
    const typed = (customerId: string, movedId = "") =>
      hasPlateConflict({ customerId, vehicleId: NEW_RECORD, newVehicle: { plate: "20uv31", movedId } }, vehicles);
    expect(typed(NEW_RECORD)).toBe(true);
    expect(typed("2")).toBe(true);
    expect(typed("2", "v1")).toBe(false);
    expect(typed("2", "v2")).toBe(true);
    expect(typed("1")).toBe(false);
    expect(hasPlateConflict({ customerId: "2", vehicleId: "v9", newVehicle: { plate: "20uv31" } }, vehicles)).toBe(false);
  });
});

describe("guardar o que é novo", () => {
  const setup = () => {
    const saved: string[] = [];
    return {
      saved,
      addCustomer: vi.fn(async (input: Omit<Customer, "id" | "slug">): Promise<Customer> => ({ ...input, id: "novo-c", slug: "c-9" })),
      addVehicle: vi.fn(async (input: Omit<Vehicle, "id">): Promise<Vehicle> => ({ ...input, id: "novo-v" })),
      updateVehicle: vi.fn(async (id: string) => vehicles.find((v) => v.id === id)!),
      onSaved: vi.fn((field: string, id: string) => void saved.push(`${field}=${id}`)),
    };
  };
  const both = {
    customerId: NEW_RECORD,
    vehicleId: NEW_RECORD,
    newCustomer: { name: " Maria Santos ", phone: " 913 000 111 " },
    newVehicle: { plate: "bb22cc", make: "Opel", model: "Corsa" },
  };

  it("cliente e viatura novos, com a matrícula arrumada e sem inventar o ano", async () => {
    const actions = setup();
    expect(await saveOrderCustomer(both, vehicles, actions)).toEqual({ customerId: "novo-c", vehicleId: "novo-v" });
    expect(actions.addCustomer).toHaveBeenCalledWith({ name: "Maria Santos", phone: "913 000 111", email: "", notes: "" });
    expect(actions.addVehicle).toHaveBeenCalledWith({ customerId: "novo-c", plate: "BB-22-CC", make: "Opel", model: "Corsa", year: 0 });
  });

  it("os dois da lista: não grava nada", async () => {
    const actions = setup();
    const chosen = { ...both, customerId: "1", vehicleId: "v2" };
    expect(await saveOrderCustomer(chosen, vehicles, actions)).toEqual({ customerId: "1", vehicleId: "v2" });
    expect(actions.onSaved).not.toHaveBeenCalled();
  });

  it("falha na viatura: a segunda tentativa continua com o mesmo cliente", async () => {
    const actions = setup();
    actions.addVehicle.mockRejectedValueOnce(new Error("rede"));
    const values = { ...both };
    actions.onSaved.mockImplementation((field, id) => void Object.assign(values, { [field]: id }));

    const failed = await saveOrderCustomer(values, vehicles, actions).catch((e: unknown) => e);
    expect(failed).toBeInstanceOf(OrderCustomerError);
    expect((failed as Error).message).toBe("O cliente ficou guardado, mas a viatura não. Tenta outra vez.");
    expect(values).toMatchObject({ customerId: "novo-c", vehicleId: NEW_RECORD });

    await saveOrderCustomer(values, vehicles, actions);
    expect(actions.addCustomer).toHaveBeenCalledTimes(1);
    expect(actions.addVehicle).toHaveBeenLastCalledWith(expect.objectContaining({ customerId: "novo-c" }));
  });

  it("falha no cliente: não tenta a viatura", async () => {
    const actions = setup();
    actions.addCustomer.mockRejectedValueOnce(new Error("rede"));
    await expect(saveOrderCustomer(both, vehicles, actions)).rejects.toThrow("Não foi possível guardar o cliente.");
    expect(actions.addVehicle).not.toHaveBeenCalled();
    expect(actions.onSaved).not.toHaveBeenCalled();
  });

  it("carro já registado: muda de dono, ou usa-se tal como está se já for deste cliente", async () => {
    const actions = setup();
    const known = { ...both, newVehicle: { plate: "20 uv 31" } };
    expect(await saveOrderCustomer(known, vehicles, actions)).toEqual({ customerId: "novo-c", vehicleId: "v1" });
    expect(actions.updateVehicle).toHaveBeenCalledWith("v1", { customerId: "novo-c" });

    const own = setup();
    expect(await saveOrderCustomer({ ...known, customerId: "1" }, vehicles, own)).toEqual({ customerId: "1", vehicleId: "v1" });
    expect(own.updateVehicle).not.toHaveBeenCalled();
    expect(own.addVehicle).not.toHaveBeenCalled();
  });
});

describe("validação", () => {
  const base = { status: "waiting", description: "Revisão" };
  const issues = (values: object) => orderFormSchema.safeParse({ ...base, ...values }).error?.issues.map((i) => i.path.join(".")) ?? [];

  it("novo cliente pede só o nome e a matrícula", () => {
    expect(issues({ customerId: NEW_RECORD, vehicleId: NEW_RECORD, newCustomer: { name: "  " }, newVehicle: { plate: "" } })).toEqual([
      "newCustomer.name",
      "newVehicle.plate",
    ]);
    expect(issues({ customerId: NEW_RECORD, vehicleId: NEW_RECORD, newCustomer: { name: "Maria" }, newVehicle: { plate: "BB-22-CC" } })).toEqual([]);
  });

  it("mostra todos os erros de uma vez e ignora o que ficou escrito quando se volta à lista", () => {
    expect(issues({ customerId: "1", vehicleId: NEW_RECORD, description: "", newVehicle: { plate: "" } }).sort()).toEqual([
      "description",
      "newVehicle.plate",
    ]);
    expect(issues({ customerId: "1", vehicleId: "v1", newCustomer: { name: "" }, newVehicle: { plate: "" } })).toEqual([]);
  });

  it("as fichas aceitam o que a ordem deixa em branco", () => {
    expect(customerFormSchema.safeParse({ name: "Maria", phone: "" }).success).toBe(true);
    const parsed = vehicleFormSchema.parse({ customerId: "1", plate: "BB-22-CC", make: "", model: "", year: "" });
    expect(vehicleToRow(parsed).year).toBeNull();
    expect(vehicleFormSchema.safeParse({ customerId: "1", plate: "BB-22-CC", year: "14" }).success).toBe(false);
    expect(vehicleToRow(vehicles[0]).year).toBe(2014);
  });

  it("o nome da viatura não mostra o que falta", () => {
    expect(vehicleName(vehicles[0])).toBe("Opel Corsa (2014)");
    expect(vehicleName({ make: "Opel", model: "", year: 0 })).toBe("Opel");
    expect(vehicleName({ make: "", model: "", year: 0 })).toBe("");
  });
});

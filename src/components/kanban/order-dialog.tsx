"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type BaseSyntheticEvent } from "react";
import {
  useForm,
  useFieldArray,
  type UseFormRegister,
  type FieldErrors,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  closestCenter,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { toast } from "sonner";
import type { OrderDates, ServiceItem, OrderStatus } from "@/types";
import { useOrderStore } from "@/stores/order-store";
import { useCustomerStore } from "@/stores/customer-store";
import { useVehicleStore } from "@/stores/vehicle-store";
import { NEW_RECORD, OrderCustomerError, hasPlateConflict, saveOrderCustomer } from "@/lib/order-customer";
import { orderFormSchema, type OrderFormValues } from "@/lib/order-form-schema";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { DateTimeField } from "@/components/ui/date-time-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { isTouch, showFirstError } from "@/lib/touch";
import { cn } from "@/lib/utils";
import { formatEuro } from "@/lib/format";
import { daysInWorkshop, fromDateTimeLocal, inWorkshopLabel, toDateTimeLocal } from "@/lib/stay";
import { GripVertical, Plus, Trash2 } from "lucide-react";
import {
  DialogDeleteConfirm,
  DialogFormActions,
} from "@/components/ui/dialog-form-actions";
import { ReadOnlyDialogFooter } from "@/components/layout/read-only-dialog-footer";
import { useCalendarEnabled, useCanWrite, useTrackCosts } from "@/stores/workshop-store";
import { ExpectedArrivalFields } from "@/components/kanban/expected-arrival-fields";
import { OrderCustomerFields } from "@/components/kanban/order-customer-fields";
import { OrderWorkLog } from "@/components/kanban/order-work-log";

/**
 * Colunas das linhas de peças.
 * sm+: pega · descrição · qtd. · preço · (custo) · total · remover, numa linha.
 * Telemóvel: 1.ª linha pega · descrição · remover; 2.ª linha qtd. · (custo) · preço, com rótulos e a largura toda.
 */
/** Números alinhados à direita e sem as setas do browser (que empurravam os valores). */
const NUMBER_INPUT =
  "text-right tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";

/** Símbolo € dentro do campo, à direita: o cabeçalho fica numa linha e os valores alinham. */
function EuroSuffix() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground"
    >
      €
    </span>
  );
}

const ITEM_GRID =
  "grid gap-2 grid-cols-[28px_minmax(0,1fr)_44px] sm:grid-cols-[28px_minmax(0,1fr)_84px_108px_96px_40px]";
const ITEM_GRID_COST =
  "grid gap-2 grid-cols-[28px_minmax(0,1fr)_44px] sm:grid-cols-[28px_minmax(0,1fr)_72px_100px_100px_96px_40px]";

/** 34.8 lê-se "34,80" no campo. Valores com mais de duas casas ficam como estão, para nada mudar ao guardar. */
const withCents = (value: number) => (Number(value.toFixed(2)) === value ? value.toFixed(2) : value);

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: "waiting", label: "Em espera" },
  { value: "in_progress", label: "Em curso" },
  { value: "done", label: "Concluída" },
  { value: "delivered", label: "Entregue" },
];

type OrderDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  orderId: string | null;
};

export function OrderDialog({ open, onOpenChange, orderId }: OrderDialogProps) {
  const order = useOrderStore((s) =>
    orderId ? s.getOrderById(orderId) : undefined,
  );
  const addOrder = useOrderStore((s) => s.addOrder);
  const updateOrder = useOrderStore((s) => s.updateOrder);
  const deleteOrder = useOrderStore((s) => s.deleteOrder);
  const canWrite = useCanWrite();
  const trackCosts = useTrackCosts();
  const calendarEnabled = useCalendarEnabled();
  const isEdit = !!orderId && !!order;
  const canCreateCustomer = canWrite && !orderId;

  const defaultValues: OrderFormValues = useMemo(
    () =>
      order
        ? {
            customerId: order.customerId,
            vehicleId: order.vehicleId,
            status: order.status,
            description: order.description,
            notes: order.notes ?? "",
            paid: order.paid,
            checkedInAt: toDateTimeLocal(order.checkedInAt),
            checkedOutAt: toDateTimeLocal(order.checkedOutAt),
            expectedOn: order.expectedOn ?? "",
            expectedTime: order.expectedTime ?? "",
            items:
              order.items.length > 0
                ? order.items.map((i) => ({
                    description: i.description,
                    quantity: i.quantity,
                    unitPrice: withCents(i.unitPrice),
                    unitCost: i.unitCost == null ? null : withCents(i.unitCost),
                  }))
                : [
                    {
                      description: "",
                      quantity: 1,
                      unitPrice: 0,
                      unitCost: null,
                    },
                  ],
          }
        : {
            customerId: "",
            vehicleId: "",
            status: "waiting" as OrderStatus,
            description: "",
            notes: "",
            paid: false,
            checkedInAt: "",
            checkedOutAt: "",
            expectedOn: "",
            expectedTime: "",
            newCustomer: { name: "", phone: "" },
            newVehicle: { plate: "", make: "", model: "", movedId: "" },
            items: [
              { description: "", quantity: 1, unitPrice: 0, unitCost: null },
            ],
          },
    [order],
  );

  const form = useForm<OrderFormValues>({
    resolver: zodResolver(orderFormSchema),
    defaultValues,
    shouldFocusError: !isTouch(),
  });
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    control,
    formState: { errors },
  } = form;
  // Registados primeiro, pela ordem do ecrã: com erros, o cursor vai para o primeiro campo por corrigir.
  register("customerId");
  register("newCustomer.name");
  register("vehicleId");
  register("newVehicle.plate");

  const { fields, append, remove, move } = useFieldArray({
    control,
    name: "items",
  });

  // Já está a gravar, ou já gravou e a janela está a fechar: um segundo toque não cria outra ordem.
  const saving = useRef(false);
  /** Cliente criado nesta janela enquanto a ordem ainda não ficou guardada. */
  const createdCustomer = useRef<string | null>(null);

  const [deleteStep, setDeleteStep] = useState<"idle" | "confirm">("idle");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (open) {
      // Oficina ainda sem clientes: não há lista para escolher, começa-se logo a escrever.
      const noCustomers = canCreateCustomer && useCustomerStore.getState().customers.length === 0;
      reset(noCustomers ? { ...defaultValues, customerId: NEW_RECORD, vehicleId: NEW_RECORD } : defaultValues);
      setSubmitError(null);
      setIsSubmitting(false);
      setDeleteStep("idle");
      saving.current = false;
      createdCustomer.current = null;
    }
  }, [open, orderId, defaultValues, reset, canCreateCustomer]);

  const handleOpenChange = (next: boolean) => {
    // A meio de criar cliente, viatura e ordem, fechar escondia um erro.
    if (!next && saving.current && canCreateCustomer) return;
    if (!next && createdCustomer.current) {
      toast(`A ordem não foi criada, mas a ficha de ${createdCustomer.current} ficou guardada.`);
    }
    onOpenChange(next);
  };

  const paid = watch("paid") ?? false;
  const status = watch("status");
  const checkedInValue = watch("checkedInAt") ?? "";
  const checkedOutValue = watch("checkedOutAt") ?? "";
  // Momento de abertura do diálogo (para "na oficina há X dias"); fixo para o render ser puro.
  const [openedAt] = useState(() => new Date());
  const entryDays =
    order && order.checkedInAt && checkedInValue === toDateTimeLocal(order.checkedInAt)
      ? daysInWorkshop(order, openedAt)
      : null;
  const watchedItems = watch("items");
  const orderTotal = (watchedItems ?? []).reduce((sum, item) => {
    const line = Number(item?.quantity) * Number(item?.unitPrice);
    return Number.isFinite(line) ? sum + line : sum;
  }, 0);
  // Linhas sem custo (ex.: mão de obra) contam como custo zero.
  const orderCost = (watchedItems ?? []).reduce((sum, item) => {
    if (
      item?.unitCost === null ||
      item?.unitCost === undefined ||
      item?.unitCost === ""
    )
      return sum;
    const line = Number(item?.quantity) * Number(item?.unitCost);
    return Number.isFinite(line) ? sum + line : sum;
  }, 0);
  const orderMargin = orderTotal - orderCost;
  const orderMarginPct =
    orderTotal > 0 ? (orderMargin / orderTotal) * 100 : null;
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (data: OrderFormValues, event?: BaseSyntheticEvent) => {
    if (!canWrite || saving.current) return;
    setSubmitError(null);
    const { vehicles, addVehicle, updateVehicle } = useVehicleStore.getState();
    if (hasPlateConflict(data, vehicles)) {
      setError(
        "newVehicle.plate",
        { message: "Escolhe se usas essa ficha ou se o carro mudou de dono." },
        { shouldFocus: !isTouch() },
      );
      showFirstError(null, event);
      return;
    }
    saving.current = true;
    setIsSubmitting(true);
    try {
      const rawItems = data.items ?? [];
      const orderItems: ServiceItem[] = rawItems
        .filter((i) => i.description.trim() !== "")
        .map((i) => ({
          description: i.description,
          quantity: Number(i.quantity),
          unitPrice: Number(i.unitPrice),
          // Com a opção desligada os custos já gravados mantêm-se (vêm nos valores do formulário).
          unitCost:
            i.unitCost === null || i.unitCost === undefined || i.unitCost === ""
              ? null
              : Number(i.unitCost),
        }));

      // Datas: só as que foram mexidas (vazias ficam para a marcação automática).
      const dates: OrderDates = {};
      if ((data.checkedInAt ?? "") !== (defaultValues.checkedInAt ?? "")) {
        dates.checkedInAt = fromDateTimeLocal(data.checkedInAt);
      }
      if (
        data.status === "delivered" &&
        (data.checkedOutAt ?? "") !== (defaultValues.checkedOutAt ?? "")
      ) {
        dates.checkedOutAt = fromDateTimeLocal(data.checkedOutAt);
      }
      // Chegada prevista: só com as Marcações ligadas (desligadas, a chave não vai e nada se apaga).
      if (calendarEnabled) {
        const expectedOn = data.expectedOn ?? "";
        const expectedTime = expectedOn ? (data.expectedTime ?? "") : "";
        if (expectedOn !== (defaultValues.expectedOn ?? "")) {
          dates.expectedOn = expectedOn || null;
        }
        if (expectedTime !== (defaultValues.expectedTime ?? "")) {
          dates.expectedTime = expectedTime || null;
        }
      }

      const { customerId, vehicleId } = await saveOrderCustomer(data, vehicles, {
        addCustomer: useCustomerStore.getState().addCustomer,
        addVehicle,
        updateVehicle,
        onSaved: (field, id) => {
          setValue(field, id);
          if (field === "customerId") createdCustomer.current = data.newCustomer?.name?.trim() ?? "";
        },
      });

      const payload = {
        customerId,
        vehicleId,
        status: data.status,
        description: data.description,
        notes: data.notes ?? "",
        paid: data.paid ?? false,
        items: orderItems,
        dates,
      };

      if (isEdit && order) {
        await updateOrder(order.id, payload);
      } else {
        await addOrder(payload);
      }
      onOpenChange(false);
    } catch (err) {
      if (err instanceof OrderCustomerError) {
        // Outro telemóvel pode ter acabado de criar este cliente ou carro: com a lista fresca, a janela diz qual é.
        await Promise.all([useCustomerStore.getState().refresh(), useVehicleStore.getState().refresh()]);
      }
      setSubmitError(
        !(err instanceof OrderCustomerError) && (createdCustomer.current || data.vehicleId === NEW_RECORD)
          ? "O cliente e a viatura ficaram guardados, mas a ordem não. Tenta outra vez."
          : err instanceof Error
            ? err.message
            : "Erro ao guardar ordem",
      );
      saving.current = false;
      setIsSubmitting(false);
    }
  };

  const addItem = () => {
    append({ description: "", quantity: 1, unitPrice: 0, unitCost: null });
  };

  const removeItem = (index: number) => {
    remove(index);
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleItemsDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;
      const oldIndex = fields.findIndex((f) => f.id === active.id);
      const newIndex = fields.findIndex((f) => f.id === over.id);
      if (oldIndex !== -1 && newIndex !== -1) {
        move(oldIndex, newIndex);
      }
    },
    [fields, move],
  );

  const handleDelete = async () => {
    if (!order || !canWrite) return;
    setSubmitError(null);
    setIsDeleting(true);
    try {
      await deleteOrder(order.id);
      onOpenChange(false);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Erro ao eliminar a ordem",
      );
      setDeleteStep("confirm");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="max-w-lg sm:max-w-2xl lg:max-w-3xl"
        data-janela="ordem"
        data-nova={!isEdit}
        onOpenAutoFocus={(event) => {
          // Com rato e teclado começa-se na lista de clientes, e não no botão «Novo cliente» que vem antes.
          const first = (event.currentTarget as HTMLElement).querySelector<HTMLElement>("select:enabled, input:enabled");
          if (isTouch() || !first) return;
          event.preventDefault();
          first.focus();
        }}
      >
        <DialogHeader>
          <DialogTitle>
            {!canWrite
              ? "Ordem de reparação"
              : isEdit
                ? "Editar ordem de reparação"
                : "Nova ordem de reparação"}
          </DialogTitle>
          {isEdit && order && deleteStep === "idle" && (
            <DialogDescription className="line-clamp-2">
              {order.description}
            </DialogDescription>
          )}
        </DialogHeader>

        {deleteStep === "confirm" && order && canWrite ? (
          <DialogDeleteConfirm
            title="Eliminar esta ordem de reparação?"
            description={order.description}
            warning="Ação permanente: a ordem e todas as linhas são eliminadas."
            error={submitError}
            isDeleting={isDeleting}
            onBack={() => {
              setDeleteStep("idle");
              setSubmitError(null);
            }}
            onConfirm={() => void handleDelete()}
          />
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit, showFirstError)}
            className="flex flex-col gap-4"
          >
            <fieldset
              disabled={!canWrite}
              className="m-0 flex min-w-0 flex-col gap-4 border-0 p-0"
            >
              <OrderCustomerFields form={form} canCreate={canCreateCustomer} />

              <div className="grid gap-2">
                <Label htmlFor="description">Descrição do serviço</Label>
                <Input
                  id="description"
                  placeholder="Ex.: Troca de pastilhas dianteiras"
                  aria-invalid={errors.description ? true : undefined}
                  {...register("description")}
                />
                {errors.description && (
                  <p className="text-sm text-red-600 dark:text-red-400">
                    {errors.description.message}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2 sm:items-end">
                <div className="grid gap-2">
                  <Label htmlFor="status">Estado</Label>
                  <Select id="status" {...register("status")}>
                    {STATUS_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="flex min-h-11 items-center justify-between gap-4 rounded-md border border-border px-3 py-2">
                  <div className="grid gap-0.5">
                    <Label htmlFor="paid" className="cursor-pointer">
                      Serviço pago?
                    </Label>
                    <span className="text-xs text-muted-foreground">
                      {paid ? "Marcado como pago" : "Por pagar"}
                    </span>
                  </div>
                  <Switch
                    id="paid"
                    checked={paid}
                    onCheckedChange={(value) =>
                      setValue("paid", value, { shouldDirty: true })
                    }
                    aria-label="Serviço pago"
                  />
                </div>
              </div>

              {calendarEnabled && (
                <ExpectedArrivalFields
                  register={register}
                  watch={watch}
                  setValue={setValue}
                  errors={errors}
                  arrived={Boolean(order?.checkedInAt)}
                  readOnly={!canWrite}
                />
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid content-start gap-2">
                  <Label htmlFor="checkedInAt">Entrada na oficina</Label>
                  <DateTimeField
                    id="checkedInAt"
                    type="datetime-local"
                    current={checkedInValue}
                    aria-describedby="checkedInAt-hint"
                    {...register("checkedInAt")}
                  />
                  <p id="checkedInAt-hint" className="text-xs text-muted-foreground">
                    {checkedInValue
                      ? entryDays !== null
                        ? inWorkshopLabel(entryDays)
                        : "Corrige se o carro chegou noutra altura."
                      : "Fica marcada quando a ordem passa a Em curso."}
                  </p>
                </div>
                {/* No telemóvel a saída só aparece quando há saída para marcar. */}
                <div className={cn("grid content-start gap-2", status !== "delivered" && !checkedOutValue && "max-sm:hidden")}>
                  <Label htmlFor="checkedOutAt">Saída</Label>
                  <DateTimeField
                    id="checkedOutAt"
                    type="datetime-local"
                    current={checkedOutValue}
                    disabled={status !== "delivered"}
                    aria-invalid={errors.checkedOutAt ? true : undefined}
                    aria-describedby="checkedOutAt-hint"
                    {...register("checkedOutAt")}
                  />
                  {errors.checkedOutAt ? (
                    <p id="checkedOutAt-hint" className="text-sm text-red-600 dark:text-red-400">
                      {errors.checkedOutAt.message}
                    </p>
                  ) : (
                    <p id="checkedOutAt-hint" className="text-xs text-muted-foreground">
                      {status !== "delivered"
                        ? "Fica marcada quando a ordem passa a Entregue."
                        : checkedOutValue
                          ? "Corrige se o carro saiu noutra altura."
                          : "Fica marcada ao guardar."}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Peças e mão de obra</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addItem}
                    data-medir="ordem:adicionou_linha"
                  >
                    <Plus className="h-4 w-4" />
                    Adicionar
                  </Button>
                </div>
                <div className="space-y-3 rounded-md border border-border p-3 max-sm:pt-4">
                  <div
                    className={cn(
                      trackCosts ? ITEM_GRID_COST : ITEM_GRID,
                      "items-center px-1 text-sm font-medium text-muted-foreground max-sm:hidden",
                    )}
                  >
                    <span aria-hidden />
                    <span>Descrição</span>
                    <span className="hidden whitespace-nowrap text-right sm:block">
                      Qtd.
                    </span>
                    {trackCosts && (
                      <span className="hidden whitespace-nowrap text-right sm:block">
                        Custo oficina
                      </span>
                    )}
                    <span className="hidden whitespace-nowrap text-right sm:block">
                      Preço cliente
                    </span>
                    <span className="hidden text-right sm:block">Total</span>
                    <span aria-hidden />
                  </div>
                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleItemsDragEnd}
                  >
                    <SortableContext
                      items={fields.map((f) => f.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      <div className="space-y-3 max-sm:divide-y max-sm:divide-border max-sm:[&>*:not(:last-child)]:pb-4">
                        {fields.map((field, index) => (
                          <ServiceItemRow
                            key={field.id}
                            id={field.id}
                            index={index}
                            defaultDescription={String(field.description ?? "")}
                            defaultQuantity={String(field.quantity ?? "")}
                            defaultUnitPrice={String(field.unitPrice ?? "")}
                            defaultUnitCost={
                              field.unitCost == null
                                ? ""
                                : String(field.unitCost)
                            }
                            register={register}
                            errors={errors}
                            trackCosts={trackCosts}
                            lineTotal={
                              Number(watchedItems?.[index]?.quantity) *
                              Number(watchedItems?.[index]?.unitPrice)
                            }
                            onRemove={() => removeItem(index)}
                            canRemove={fields.length > 1}
                          />
                        ))}
                      </div>
                    </SortableContext>
                  </DndContext>
                  <div className="border-t border-border px-1 pt-3">
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-sm text-muted-foreground">
                        Total da ordem
                      </span>
                      <span className="text-lg font-semibold tabular-nums">
                        {formatEuro(orderTotal)}
                      </span>
                    </div>
                    {trackCosts && (
                      <>
                      <dl className="m-0 mt-2 grid gap-1 text-sm">
                        <div className="flex items-baseline justify-between gap-4">
                          <dt className="text-muted-foreground">
                            Custo das peças
                          </dt>
                          <dd className="m-0 tabular-nums text-muted-foreground">
                            {formatEuro(orderCost)}
                          </dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-4">
                          <dt className="text-muted-foreground">Margem</dt>
                          <dd
                            className={cn(
                              "m-0 font-medium tabular-nums",
                              orderMargin < 0
                                ? "text-red-600 dark:text-red-400"
                                : "text-foreground",
                            )}
                          >
                            {formatEuro(orderMargin)}
                            {orderMarginPct !== null && (
                              <span className="ml-1.5 font-normal text-muted-foreground">
                                (
                                {orderMarginPct.toLocaleString("pt-PT", {
                                  maximumFractionDigits: 0,
                                })}
                                %)
                              </span>
                            )}
                          </dd>
                        </div>
                      </dl>
                      <p className="m-0 mt-1 text-xs text-muted-foreground">
                        Linhas sem custo (como a mão de obra) contam como custo zero.
                      </p>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="notes">Nota no cartão</Label>
                <Textarea id="notes" rows={2} placeholder="Observações internas…" {...register("notes")} />
              </div>
            </fieldset>

            {isEdit && order && <OrderWorkLog key={order.id} orderId={order.id} />}

            {canWrite ? (
              <DialogFormActions
                onCancel={() => handleOpenChange(false)}
                submitLabel={isEdit ? "Guardar" : "Criar ordem"}
                isSubmitting={isSubmitting}
                error={submitError}
                deleteLabel={isEdit ? "Eliminar ordem" : undefined}
                onDelete={
                  isEdit
                    ? () => {
                        setSubmitError(null);
                        setDeleteStep("confirm");
                      }
                    : undefined
                }
              />
            ) : (
              <ReadOnlyDialogFooter onClose={() => handleOpenChange(false)} />
            )}
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

type ServiceItemRowProps = {
  id: string;
  index: number;
  defaultDescription: string;
  defaultQuantity: string;
  defaultUnitPrice: string;
  defaultUnitCost: string;
  register: UseFormRegister<OrderFormValues>;
  errors: FieldErrors<OrderFormValues>;
  onRemove: () => void;
  canRemove: boolean;
  lineTotal: number;
  trackCosts: boolean;
};

function ServiceItemRow({
  id,
  index,
  defaultDescription,
  defaultQuantity,
  defaultUnitPrice,
  defaultUnitCost,
  register,
  errors,
  onRemove,
  canRemove,
  lineTotal,
  trackCosts,
}: ServiceItemRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const lineErrors = errors.items?.[index];
  const numberError =
    lineErrors?.quantity?.message ?? lineErrors?.unitCost?.message ?? lineErrors?.unitPrice?.message;

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        trackCosts ? ITEM_GRID_COST : ITEM_GRID,
        "items-end",
        isDragging && "relative z-10 opacity-80",
      )}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        className="relative flex h-11 w-7 touch-none items-center justify-center self-end rounded-md before:absolute before:inset-y-0 before:-inset-x-2 before:content-[''] text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-grab active:cursor-grabbing"
        aria-label="Reordenar linha"
        data-arrasta="linha"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <div className="space-y-1.5">
        <Label htmlFor={`items.${index}.description`} className="sr-only">
          Descrição
        </Label>
        <Input
          id={`items.${index}.description`}
          placeholder="Ex.: Pastilhas dianteiras"
          defaultValue={defaultDescription}
          {...register(`items.${index}.description`)}
          className="min-w-0"
        />
        {errors.items?.[index]?.description && (
          <p className="text-xs text-red-600 dark:text-red-400">
            {errors.items[index]?.description?.message}
          </p>
        )}
      </div>
      <div className={cn("grid gap-2 max-sm:order-last max-sm:col-span-3 sm:contents", trackCosts ? "grid-cols-3" : "grid-cols-2")}>
      <div className="space-y-1 sm:space-y-1.5">
        <Label
          htmlFor={`items.${index}.quantity`}
          className="text-xs font-normal text-muted-foreground whitespace-nowrap sm:sr-only"
        >
          <span aria-hidden className="sm:hidden">
            Qtd.
          </span>
          <span className="sr-only">Quantidade</span>
        </Label>
        <Input
          id={`items.${index}.quantity`}
          type="number"
          step="0.01"
          placeholder="1"
          defaultValue={defaultQuantity}
          aria-invalid={errors.items?.[index]?.quantity ? true : undefined}
          {...register(`items.${index}.quantity`)}
          inputMode="decimal"
          className={NUMBER_INPUT}
        />
      </div>
      {trackCosts && (
        <div className="space-y-1 sm:space-y-1.5">
          <Label
            htmlFor={`items.${index}.unitCost`}
            className="text-xs font-normal text-muted-foreground whitespace-nowrap sm:sr-only"
          >
            <span aria-hidden className="sm:hidden">
              Custo
            </span>
            <span className="sr-only">Custo oficina</span>
          </Label>
          <div className="relative">
            <Input
              id={`items.${index}.unitCost`}
              type="number"
              step="0.01"
              min="0"
              inputMode="decimal"
              placeholder="0,00"
              defaultValue={defaultUnitCost}
              aria-invalid={errors.items?.[index]?.unitCost ? true : undefined}
              {...register(`items.${index}.unitCost`)}
              className={cn(NUMBER_INPUT, "pr-7 text-muted-foreground")}
            />
            <EuroSuffix />
          </div>
        </div>
      )}
      <div className="space-y-1 sm:space-y-1.5">
        <Label
          htmlFor={`items.${index}.unitPrice`}
          className="text-xs font-normal text-muted-foreground whitespace-nowrap sm:sr-only"
        >
          <span aria-hidden className="sm:hidden">
            Preço
          </span>
          <span className="sr-only">Preço cliente</span>
        </Label>
        <div className="relative">
          <Input
            id={`items.${index}.unitPrice`}
            type="number"
            step="0.01"
            inputMode="decimal"
            placeholder="0,00"
            defaultValue={defaultUnitPrice}
            aria-invalid={errors.items?.[index]?.unitPrice ? true : undefined}
            {...register(`items.${index}.unitPrice`)}
            className={cn(NUMBER_INPUT, "pr-7")}
          />
          <EuroSuffix />
        </div>
      </div>
      </div>
      <span className="hidden h-11 items-center justify-end text-sm tabular-nums text-muted-foreground sm:flex">
        {Number.isFinite(lineTotal) ? formatEuro(lineTotal) : "-"}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onRemove}
        disabled={!canRemove}
        className="self-end"
        aria-label="Remover linha"
        data-medir="ordem:removeu_linha"
      >
        <Trash2 className="h-4 w-4 text-muted-foreground" />
      </Button>
      {numberError && (
        <p className="order-last col-span-full text-xs text-red-600 dark:text-red-400">{numberError}</p>
      )}
    </div>
  );
}

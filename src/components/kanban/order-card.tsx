"use client";

import type { ServiceOrder, Vehicle } from "@/types";
import { useVehicleStore } from "@/stores/vehicle-store";
import { useCustomerStore } from "@/stores/customer-store";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatEuro, vehicleName } from "@/lib/format";
import { usePreferencesStore } from "@/stores/preferences-store";
import { useState } from "react";
import { AlertTriangle, CalendarClock, CheckCircle2, Clock, GripVertical, Pencil } from "lucide-react";
import { STALE_AFTER_DAYS, daysInWorkshop, inWorkshopLabel } from "@/lib/stay";
import { Button } from "@/components/ui/button";
import { useCalendarEnabled, useCanWrite } from "@/stores/workshop-store";
import { formatDayMonth } from "@/lib/calendar";

type OrderCardProps = {
  order: ServiceOrder;
  onClick?: () => void;
  onEdit?: () => void;
};

const vehicleLine = ({ plate, make, model }: Vehicle) =>
  [plate, vehicleName({ make, model })].filter(Boolean).join(" · ");

/** Versão só visual do cartão para o DragOverlay (fica por cima de tudo). */
const PRICES_HIDDEN = "••••";

export function OrderCardPreview({ order }: { order: ServiceOrder }) {
  const getVehicle = useVehicleStore((s) => s.getVehicleById);
  const getCustomer = useCustomerStore((s) => s.getCustomerById);
  const pricesVisible = usePreferencesStore((s) => s.pricesVisible);
  const vehicle = getVehicle(order.vehicleId);
  const customer = getCustomer(order.customerId);
  const itemCount = order.items.length;
  const total = order.items.reduce(
    (sum, i) => sum + i.quantity * i.unitPrice,
    0,
  );

  return (
    <Card className="cursor-grabbing shadow-lg ring-2 ring-primary rotate-2 w-[280px]">
      <CardHeader className="flex flex-row items-start gap-2 space-y-0 p-3">
        <div className="min-w-[44px] min-h-[44px] flex items-center justify-center text-muted-foreground touch-none">
          <GripVertical className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-foreground truncate">
            {customer?.name ?? "-"}
          </p>
          <p className="text-xs text-muted-foreground">
            {vehicle
              ? vehicleLine(vehicle)
              : "-"}
          </p>
        </div>
      </CardHeader>
      <CardContent className="p-3 pt-0 space-y-2">
        <p className="text-sm text-muted-foreground line-clamp-2">
          {order.description || "Sem descrição"}
        </p>
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <Badge variant={order.status} className="text-xs shrink-0">
            {order.status === "waiting" && "Em espera"}
            {order.status === "in_progress" && "Em curso"}
            {order.status === "done" && "Concluída"}
            {order.status === "delivered" && "Entregue"}
          </Badge>
          {order.paid && <PaidBadge />}
          <span className="text-sm text-muted-foreground">
            {itemCount} {itemCount === 1 ? "item" : "itens"}
          </span>
          <span className="text-sm font-medium ml-auto tabular-nums">
            {pricesVisible ? formatEuro(total) : PRICES_HIDDEN}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

/** "Na oficina há N dias", com aviso a partir de STALE_AFTER_DAYS. */
function StayLine({ order }: { order: ServiceOrder }) {
  // Momento em que o cartão apareceu; fixo para o render ser puro.
  const [now] = useState(() => new Date());
  const days = daysInWorkshop(order, now);
  if (days === null) return null;
  const stale = days >= STALE_AFTER_DAYS;
  return (
    <p
      className={cn(
        "flex items-center gap-1.5 text-xs",
        stale ? "font-medium text-amber-700 dark:text-amber-400" : "text-muted-foreground",
      )}
      title={stale ? `Está cá há ${STALE_AFTER_DAYS} dias ou mais` : undefined}
    >
      {stale ? (
        <AlertTriangle className="size-3.5 shrink-0" aria-hidden />
      ) : (
        <Clock className="size-3.5 shrink-0" aria-hidden />
      )}
      {inWorkshopLabel(days)}
    </p>
  );
}

/** "Chega a 12 nov., 09:30" nas ordens em espera (com as Marcações ligadas). */
function ExpectedLine({ order }: { order: ServiceOrder }) {
  const calendarEnabled = useCalendarEnabled();
  if (!calendarEnabled || order.status !== "waiting" || order.checkedInAt || !order.expectedOn) return null;
  const when = order.expectedTime
    ? `${formatDayMonth(order.expectedOn)}, ${order.expectedTime}`
    : formatDayMonth(order.expectedOn);
  return (
    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
      <CalendarClock className="size-3.5 shrink-0" aria-hidden />
      Chega a {when}
    </p>
  );
}

function PaidBadge() {
  return (
    <Badge
      variant="done"
      className="text-xs shrink-0 gap-1"
      title="Serviço pago"
    >
      <CheckCircle2 className="h-3 w-3" />
      Pago
    </Badge>
  );
}

export function OrderCard({ order, onClick, onEdit }: OrderCardProps) {
  const getVehicle = useVehicleStore((s) => s.getVehicleById);
  const getCustomer = useCustomerStore((s) => s.getCustomerById);
  const pricesVisible = usePreferencesStore((s) => s.pricesVisible);
  const vehicle = getVehicle(order.vehicleId);
  const customer = getCustomer(order.customerId);
  const canWrite = useCanWrite();

  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: order.id,
      data: { order },
      disabled: !canWrite,
    });

  const style = transform
    ? {
        transform: CSS.Translate.toString(transform),
      }
    : undefined;

  const itemCount = order.items.length;
  const total = order.items.reduce(
    (sum, i) => sum + i.quantity * i.unitPrice,
    0,
  );

  return (
    <Card
      ref={setNodeRef}
      data-order-id={order.id}
      style={style}
      className={cn(
        "shadow-sm transition-shadow hover:shadow-md",
        isDragging && "opacity-40 shadow-lg ring-2 ring-primary",
      )}
      onClick={onClick}
    >
      <CardHeader className="flex flex-row items-start gap-2 space-y-0 p-3">
        {canWrite && (
          <button
            type="button"
            className="touch-none touch-manipulation p-1 -m-1 cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground min-w-[44px] min-h-[44px] flex items-center justify-center"
            {...attributes}
            {...listeners}
            aria-label="Arrastar"
            data-arrasta="carro"
            onClick={(e) => e.stopPropagation()}
          >
            <GripVertical className="h-5 w-5" />
          </button>
        )}
        <div className="flex-1 min-w-0">
          <p className="font-medium text-foreground truncate">
            {customer?.name ?? "-"}
          </p>
          <p className="text-xs text-muted-foreground">
            {vehicle
              ? vehicleLine(vehicle)
              : "-"}
          </p>
        </div>
        {onEdit && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="min-h-[44px] min-w-[44px] shrink-0"
            aria-label="Editar ordem de reparação"
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }}
          >
            <Pencil className="h-4 w-4" />
          </Button>
        )}
      </CardHeader>
      <CardContent className="p-3 pt-0 space-y-2">
        <p className="text-sm text-muted-foreground line-clamp-2">
          {order.description || "Sem descrição"}
        </p>
        {order.notes?.trim() && (
          <p className="text-xs text-muted-foreground line-clamp-1">
            Nota: {order.notes}
          </p>
        )}
        <StayLine order={order} />
        <ExpectedLine order={order} />
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <Badge variant={order.status} className="text-xs shrink-0">
            {order.status === "waiting" && "Em espera"}
            {order.status === "in_progress" && "Em curso"}
            {order.status === "done" && "Concluída"}
            {order.status === "delivered" && "Entregue"}
          </Badge>
          {order.paid && <PaidBadge />}
          <span className="text-sm text-muted-foreground">
            {itemCount} {itemCount === 1 ? "item" : "itens"}
          </span>
          <span className="text-sm font-medium ml-auto tabular-nums">
            {pricesVisible ? formatEuro(total) : PRICES_HIDDEN}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

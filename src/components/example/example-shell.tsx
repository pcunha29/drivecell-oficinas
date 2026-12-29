"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { useAppointmentStore } from "@/stores/appointment-store";
import { useCustomerStore } from "@/stores/customer-store";
import { useOrderStore } from "@/stores/order-store";
import { usePreferencesStore } from "@/stores/preferences-store";
import { useVehicleStore } from "@/stores/vehicle-store";
import { useWorkshopStore } from "@/stores/workshop-store";
import { ExampleBanner } from "./example-banner";
import { ExampleHeader } from "./example-header";
import { useExampleMetrics } from "./use-example-metrics";

/** Esvazia as lojas ao sair, para a app a sério nunca mostrar dados de exemplo (nem por um instante). */
function clearStores() {
  useWorkshopStore.setState({ workshop: null, role: null, canWrite: false });
  useOrderStore.setState({ orders: [] });
  useCustomerStore.setState({ customers: [] });
  useVehicleStore.setState({ vehicles: [] });
  useAppointmentStore.setState({ appointments: [], range: null });
}

/** O mesmo que o AppProvider, sem conta: enche as lojas da app com a oficina de exemplo. */
export function ExampleShell({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  useExampleMetrics();

  useEffect(() => {
    let active = true;
    // Na app os preços começam escondidos (há clientes a ver o ecrã); aqui fazem parte do que se vem ver.
    usePreferencesStore.setState({ pricesVisible: true });
    void Promise.all([
      useWorkshopStore.getState().load(),
      useOrderStore.getState().load(),
      useCustomerStore.getState().load(),
      useVehicleStore.getState().load(),
    ]).then(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
      clearStores();
    };
  }, []);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-base text-muted-foreground">A abrir a oficina de exemplo…</p>
      </div>
    );
  }

  return (
    <AppShell header={<ExampleHeader />} banner={<ExampleBanner />}>
      {children}
    </AppShell>
  );
}

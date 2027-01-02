"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { deleteTrialRequestAction, setTrialRequestContactedAction, type SimpleActionResult } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";

/** Marcar um pedido como contactado, ou apagá-lo (com confirmação) se a pessoa o pedir. */
export function TrialRequestActions({ id, contacted }: { id: string; contacted: boolean }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  function run(action: () => Promise<SimpleActionResult>) {
    startTransition(async () => {
      const result = await action();
      if (result.status === "error") toast.error(result.message);
      else toast.success(result.message);
      setConfirming(false);
    });
  }

  if (confirming) {
    return (
      <>
        <Button type="button" variant="destructive" disabled={pending} onClick={() => run(() => deleteTrialRequestAction(id))}>
          Apagar mesmo
        </Button>
        <Button type="button" variant="ghost" disabled={pending} onClick={() => setConfirming(false)}>
          Cancelar
        </Button>
      </>
    );
  }
  return (
    <>
      <Button
        type="button"
        variant="outline"
        disabled={pending}
        onClick={() => run(() => setTrialRequestContactedAction(id, !contacted))}
      >
        {contacted ? "Voltar a por contactar" : "Já contactei"}
      </Button>
      <Button type="button" variant="ghost" disabled={pending} onClick={() => setConfirming(true)}>
        Apagar
      </Button>
    </>
  );
}

"use client";

import { useState } from "react";
import { AlertCircle, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useAppBase } from "@/lib/hooks/use-app-base";
import { useWorkshopStore } from "@/stores/workshop-store";

type WorkshopSettingsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** Definições da oficina: registo do custo das peças (margem) e exportação dos dados. */
export function WorkshopSettingsDialog({ open, onOpenChange }: WorkshopSettingsDialogProps) {
  const workshop = useWorkshopStore((s) => s.workshop);
  const role = useWorkshopStore((s) => s.role);
  const setTrackCosts = useWorkshopStore((s) => s.setTrackCosts);
  const isExample = useAppBase() !== "/app";
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isOwner = role === "owner";
  const trackCosts = workshop?.track_costs ?? false;

  async function change(value: boolean) {
    setError(null);
    setSaving(true);
    try {
      await setTrackCosts(value);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível guardar.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" data-janela="definicoes">
        <DialogHeader>
          <DialogTitle>Definições da oficina</DialogTitle>
          <DialogDescription>{workshop?.name ?? ""}</DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="flex items-start justify-between gap-4 rounded-md border border-border p-4">
            <div className="grid gap-1">
              <Label htmlFor="track-costs" className="cursor-pointer">
                Custo das peças e margem
              </Label>
              <p id="track-costs-desc" className="m-0 text-sm text-muted-foreground">
                Acrescenta o custo de cada peça nas ordens de reparação e mostra a margem da ordem e do mês na
                Faturação. Desligar não apaga os custos já registados.
              </p>
            </div>
            <Switch
              id="track-costs"
              checked={trackCosts}
              onCheckedChange={(value) => void change(value)}
              data-medir={trackCosts ? "opcoes:desligou_custos" : "opcoes:ligou_custos"}
              disabled={!isOwner || saving || !workshop}
              aria-label="Registar o custo das peças"
            />
          </div>

          {!isOwner && (
            <p className="m-0 text-sm text-muted-foreground">Só o dono da oficina pode alterar esta opção.</p>
          )}
          {error && (
            <p className="m-0 flex items-center gap-1.5 text-sm text-destructive" role="alert">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />
              {error}
            </p>
          )}

          <div className="space-y-3 rounded-md border border-border p-4">
            <div className="grid gap-1">
              <p className="m-0 text-sm font-medium">Exportar dados</p>
              <p className="m-0 text-sm text-muted-foreground">
                Ficheiros CSV que abrem no Excel.{" "}
                {isExample ? "Desligado na oficina de exemplo." : "Disponível mesmo com a conta em só-leitura."}
              </p>
            </div>
            {!isExample && (
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ["clientes", "Clientes"],
                    ["viaturas", "Viaturas"],
                    ["ordens", "Ordens e linhas"],
                    ["registo", "Registo de trabalho"],
                  ] as const
                ).map(([tipo, label]) => (
                  <Button key={tipo} asChild variant="outline" size="sm">
                    <a href={`/api/exportar?tipo=${tipo}`} download>
                      <Download aria-hidden />
                      {label}
                    </a>
                  </Button>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

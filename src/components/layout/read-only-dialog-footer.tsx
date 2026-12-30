"use client";

import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Rodapé dos diálogos quando a conta está em só-leitura: só permite fechar. */
export function ReadOnlyDialogFooter({ onClose }: { onClose: () => void }) {
  return (
    <div className="sticky -bottom-4 z-10 -mx-4 -mb-4 border-t border-border bg-muted px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:static sm:-mx-6 sm:-mb-6 sm:mt-2 sm:rounded-b-lg sm:bg-muted/30 sm:px-6 sm:py-4">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Lock className="h-4 w-4 shrink-0" aria-hidden />
          Conta em só-leitura.
        </p>
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="min-h-[44px] touch-manipulation"
        >
          Fechar
        </Button>
      </div>
    </div>
  );
}

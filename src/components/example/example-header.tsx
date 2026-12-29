"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, BarChart3, RotateCcw, Settings } from "lucide-react";
import { HeaderBar } from "@/components/layout/header-bar";
import { WorkshopSettingsDialog } from "@/components/layout/workshop-settings-dialog";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { EXAMPLE_PATH } from "@/lib/example/mode";
import { EXAMPLE_USER } from "@/lib/example/workshop";

const item = "flex min-h-[44px] items-center gap-2 cursor-pointer";

/** O cabeçalho da app, com o menu do dono da oficina de exemplo (sem perfil nem sessão). */
export function ExampleHeader() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  return (
    <>
      <HeaderBar userName={EXAMPLE_USER.name}>
        <DropdownMenuItem asChild>
          <Link href={`${EXAMPLE_PATH}/faturacao`} className={item}>
            <BarChart3 className="h-4 w-4" />
            Faturação
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem className={item} onSelect={() => setSettingsOpen(true)}>
          <Settings className="h-4 w-4" />
          Definições da oficina
        </DropdownMenuItem>
        <DropdownMenuItem className={item} data-medir="opcoes:recomecou" onSelect={() => window.location.assign(EXAMPLE_PATH)}>
          <RotateCcw className="h-4 w-4" />
          Recomeçar o exemplo
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/" className={item} data-medir="voltar_ao_site:menu">
            <ArrowLeft className="h-4 w-4" />
            Voltar ao site
          </Link>
        </DropdownMenuItem>
      </HeaderBar>
      <WorkshopSettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </>
  );
}

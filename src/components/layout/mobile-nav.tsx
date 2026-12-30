"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, LayoutDashboard, Users, Car } from "lucide-react";
import { useAppBase } from "@/lib/hooks/use-app-base";
import { cn } from "@/lib/utils";
import { useCalendarEnabled } from "@/stores/workshop-store";

const items = [
  { path: "", label: "Quadro", icon: LayoutDashboard, exact: true },
  { path: "/marcacoes", label: "Marcações", icon: CalendarDays, exact: false },
  { path: "/clientes", label: "Clientes", icon: Users, exact: false },
  { path: "/viaturas", label: "Viaturas", icon: Car, exact: false },
] as const;

/**
 * Navegação do telemóvel. Responde ao toque antes de a página chegar: o botão encolhe com o dedo em cima e a
 * marca desliza logo para o separador escolhido. Se a página demorar, a marca fica a pulsar.
 */
export function MobileNav() {
  const pathname = usePathname();
  const base = useAppBase();
  const calendarEnabled = useCalendarEnabled();
  const visibleItems = items.filter((item) => calendarEnabled || item.path !== "/marcacoes");

  /** Separador tocado, enquanto a página dele não chega. */
  const [target, setTarget] = useState<string | null>(null);
  /** Só há animação do ícone depois de um toque, não ao abrir a app. */
  const [touched, setTouched] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);
  if (lastPathname !== pathname) {
    setLastPathname(pathname);
    setTarget(null);
  }

  const currentIndex = visibleItems.findIndex((item) => {
    const href = `${base}${item.path}`;
    return item.exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  });
  const targetIndex = target === null ? -1 : visibleItems.findIndex((item) => item.path === target);
  const selectedIndex = targetIndex === -1 ? currentIndex : targetIndex;

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur md:hidden"
      aria-label="Navegação principal"
    >
      <div className="mx-auto max-w-lg px-2 pb-safe pt-1">
        <div className="relative flex items-stretch">
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute left-0 top-1.5 flex h-8 justify-center transition-[translate,opacity] duration-300 ease-[cubic-bezier(0.3,1.25,0.5,1)] motion-reduce:transition-none",
              selectedIndex === -1 && "opacity-0",
            )}
            style={{ width: `${100 / visibleItems.length}%`, translate: `${Math.max(selectedIndex, 0) * 100}% 0` }}
          >
            <span className={cn("h-full w-16 rounded-full bg-primary/12 dark:bg-primary/20", target !== null && "nav-waiting")} />
          </span>

          {visibleItems.map((item, index) => {
            const Icon = item.icon;
            const href = `${base}${item.path}`;
            const isSelected = index === selectedIndex;

            return (
              <Link
                key={item.path}
                href={href}
                // A página fica pronta antes do toque. São ecrãs sem dados: os dados já estão carregados na app.
                prefetch
                onNavigate={(event) => {
                  if (pathname === href) {
                    // Já está neste separador: sobe ao início, como nas apps do telemóvel.
                    event.preventDefault();
                    setTarget(null);
                    window.scrollTo({ top: 0 });
                    return;
                  }
                  setTouched(true);
                  setTarget(item.path);
                }}
                aria-current={index === currentIndex ? "page" : undefined}
                draggable={false}
                className={cn(
                  "group relative flex min-h-14 flex-1 select-none flex-col items-center gap-0.5 rounded-xl pb-1 pt-1.5 text-xs font-medium touch-manipulation transition-colors duration-150 [-webkit-touch-callout:none] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isSelected ? "text-primary" : "text-muted-foreground",
                )}
              >
                <span className="flex h-8 w-16 items-center justify-center rounded-full transition-[scale,background-color] duration-200 ease-out group-active:scale-90 group-active:bg-primary/12 group-active:duration-75 motion-reduce:transition-none">
                  <Icon
                    className={cn("size-[22px]", isSelected && "stroke-[2.4]", isSelected && touched && "nav-pop")}
                    aria-hidden
                  />
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

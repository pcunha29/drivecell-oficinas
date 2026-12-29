"use client";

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

export function MobileNav() {
  const pathname = usePathname();
  const base = useAppBase();
  const calendarEnabled = useCalendarEnabled();
  const visibleItems = items.filter((item) => calendarEnabled || item.path !== "/marcacoes");

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:hidden"
      aria-label="Navegação principal"
    >
      <div className="mx-auto flex max-w-lg items-stretch justify-around px-2 pb-safe pt-1">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const href = `${base}${item.path}`;
          const isActive = item.exact
            ? pathname === href
            : pathname === href || pathname.startsWith(`${href}/`);

          return (
            <Link
              key={item.path}
              href={href}
              className={cn(
                "flex flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-2 text-xs font-medium touch-manipulation min-h-[52px]",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground",
              )}
            >
              <Icon className={cn("h-5 w-5", isActive && "stroke-[2.5]")} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

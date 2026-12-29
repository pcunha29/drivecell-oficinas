"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Car, ChevronDown, LayoutDashboard, Users } from "lucide-react";
import { DrivecellIcon } from "@/components/brand/drivecell-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useAppBase } from "@/lib/hooks/use-app-base";
import { pageContainer } from "@/lib/layout";
import { cn } from "@/lib/utils";
import { useCalendarEnabled, useWorkshop } from "@/stores/workshop-store";

/** Endereços a partir do início da app (`useAppBase`). */
const navItems = [
  { path: "", label: "Quadro", icon: LayoutDashboard },
  { path: "/marcacoes", label: "Marcações", icon: CalendarDays },
  { path: "/clientes", label: "Clientes", icon: Users },
  { path: "/viaturas", label: "Viaturas", icon: Car },
];

function initials(name: string | null | undefined): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "D";
  const first = parts[0][0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1][0] ?? "") : "";
  return (first + last).toUpperCase();
}

function DemoBadge() {
  return (
    <span
      className="shrink-0 rounded border border-border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground"
      title="Oficina de demonstração"
    >
      Demo
    </span>
  );
}

type HeaderBarProps = {
  userName: string | null;
  avatarUrl?: string | null;
  /** Entradas do menu do utilizador. */
  children: React.ReactNode;
};

/** Barra do topo da app: oficina, navegação, tema e menu do utilizador. Usada pela app e pela oficina de exemplo. */
export function HeaderBar({ userName, avatarUrl, children }: HeaderBarProps) {
  const pathname = usePathname();
  const base = useAppBase();
  const { workshop } = useWorkshop();
  const calendarEnabled = useCalendarEnabled();
  const workshopName = workshop?.name ?? "DriveCell Oficinas";

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
      <div className={cn(pageContainer, "flex h-14 items-center justify-between gap-4 md:h-16")}>
        <div className="flex min-w-0 flex-1 items-center gap-4 md:gap-8">
          <Link
            href={base}
            className="flex min-w-0 shrink items-center gap-2.5 touch-manipulation"
            title={workshopName}
          >
            <DrivecellIcon variant="auto" size={24} />
            <span className="h-6 w-px shrink-0 bg-border" aria-hidden />
            <span className="truncate text-base font-semibold text-foreground md:max-w-[200px] lg:max-w-[260px]">
              {workshopName}
            </span>
            {workshop?.is_demo && <DemoBadge />}
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
            {navItems
              .filter((item) => calendarEnabled || item.path !== "/marcacoes")
              .map((item) => {
                const Icon = item.icon;
                const href = `${base}${item.path}`;
                const isActive =
                  item.path === "" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <Link
                    key={item.path}
                    href={href}
                    className={cn(
                      "flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors touch-manipulation",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </Link>
                );
              })}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-1 md:gap-2">
          <ThemeToggle />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="flex max-w-[180px] items-center gap-2 rounded-lg px-2 py-1.5 min-h-[44px] hover:bg-muted touch-manipulation"
                aria-label="Menu do utilizador"
              >
                <div className="relative hidden h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-xs font-semibold text-muted-foreground md:flex">
                  {avatarUrl ? (
                    <Image src={avatarUrl} alt="" fill className="object-cover" unoptimized />
                  ) : (
                    <span aria-hidden>{initials(userName)}</span>
                  )}
                </div>
                <span className="hidden truncate text-sm font-medium text-foreground sm:block">{userName ?? "…"}</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56" data-janela="menu">
              {children}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}

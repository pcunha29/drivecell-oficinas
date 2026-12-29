"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { getStripeBillingPortalUrl } from "@/lib/stripe";
import { getUserDisplayName } from "@/lib/supabase/user-display-name";
import {
  BarChart3,
  LogOut,
  UserCircle,
  CreditCard,
  Settings,
} from "lucide-react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { HeaderBar } from "@/components/layout/header-bar";
import { ProfileDialog } from "@/components/layout/profile-dialog";
import { WorkshopSettingsDialog } from "@/components/layout/workshop-settings-dialog";
import { useIsOwner } from "@/stores/workshop-store";

export function Header() {
  const isOwner = useIsOwner();
  const billingPortalUrl = getStripeBillingPortalUrl();
  const [userName, setUserName] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    const loadUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        setUserName(getUserDisplayName(data.user));
        const meta = data.user.user_metadata as Record<string, unknown> | undefined;
        setAvatarUrl(typeof meta?.avatar_url === "string" ? meta.avatar_url : null);
      }
    };

    void loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUserName(getUserDisplayName(session.user));
        const meta = session.user.user_metadata as Record<string, unknown> | undefined;
        setAvatarUrl(typeof meta?.avatar_url === "string" ? meta.avatar_url : null);
      } else {
        setUserName(null);
        setAvatarUrl(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = () => {
    window.location.href = "/auth/signout";
  };

  return (
    <>
      <HeaderBar userName={userName} avatarUrl={avatarUrl}>
        {isOwner && (
          <DropdownMenuItem asChild>
            <Link
              href="/app/faturacao"
              className="flex min-h-[44px] items-center gap-2 cursor-pointer"
            >
              <BarChart3 className="h-4 w-4" />
              Faturação
            </Link>
          </DropdownMenuItem>
        )}
        {billingPortalUrl && (
          <DropdownMenuItem asChild>
            <a
              href={billingPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[44px] items-center gap-2 cursor-pointer"
            >
              <CreditCard className="h-4 w-4" />
              Subscrição
            </a>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          className="flex min-h-[44px] items-center gap-2 cursor-pointer"
          onSelect={(e) => {
            e.preventDefault();
            setSettingsOpen(true);
          }}
        >
          <Settings className="h-4 w-4" />
          Definições da oficina
        </DropdownMenuItem>
        <DropdownMenuItem
          className="flex min-h-[44px] items-center gap-2 cursor-pointer"
          onSelect={(e) => {
            e.preventDefault();
            setProfileOpen(true);
          }}
        >
          <UserCircle className="h-4 w-4" />
          Perfil
        </DropdownMenuItem>
        <DropdownMenuItem
          className="flex min-h-[44px] items-center gap-2 text-muted-foreground focus:text-destructive cursor-pointer"
          onSelect={(e) => {
            e.preventDefault();
            handleLogout();
          }}
        >
          <LogOut className="h-4 w-4" />
          Terminar sessão
        </DropdownMenuItem>
      </HeaderBar>

    <WorkshopSettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />

    <ProfileDialog
      open={profileOpen}
      onOpenChange={setProfileOpen}
      currentName={userName ?? ""}
      currentAvatarUrl={avatarUrl}
      onProfileUpdated={(name, url) => {
        setUserName(name);
        setAvatarUrl(url);
      }}
    />
    </>
  );
}

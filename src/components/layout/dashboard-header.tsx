"use client";

import { useTranslations } from "next-intl";
import { Search, Bell } from "lucide-react";
import type { Session } from "next-auth";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Plan } from "@/types/subscription";

export function DashboardHeader({ user }: { user: Session["user"]; plan: Plan }) {
  const t = useTranslations();

  return (
    <header className="flex h-16 items-center gap-4 border-b border-border px-6">
      <div className="relative flex-1 max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-faint" />
        <Input placeholder={t("dashboard.search")} className="pl-9" />
      </div>
      <div className="ml-auto flex items-center gap-1.5">
        <Button variant="ghost" size="icon" aria-label="Notifications">
          <Bell className="size-4" />
        </Button>
        <ThemeToggle />
        <div className="ml-1 flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent-2 text-xs font-semibold text-accent-ink">
          {(user.name ?? user.email ?? "?").slice(0, 1).toUpperCase()}
        </div>
      </div>
    </header>
  );
}

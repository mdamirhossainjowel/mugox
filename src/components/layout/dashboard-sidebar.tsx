"use client";

import { useTranslations } from "next-intl";
import { LayoutGrid, User, Settings, LogOut, ShieldCheck } from "lucide-react";
import { signOut } from "next-auth/react";
import type { Session } from "next-auth";
import { dashboardNav } from "@/config/nav.config";
import { Link, usePathname } from "@/i18n/navigation";
import { Logo } from "@/components/shared/logo";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { hasAtLeastRole } from "@/types/roles";
import type { Plan } from "@/types/subscription";

const icons: Record<string, React.ComponentType<{ className?: string }>> = {
  "/dashboard": LayoutGrid,
  "/profile": User,
  "/settings": Settings,
};

export function DashboardSidebar({ user, plan }: { user: Session["user"]; plan: Plan }) {
  const t = useTranslations();
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-border p-4 md:flex">
      <div className="flex items-center justify-between px-2 py-2">
        <Link href="/">
          <Logo />
        </Link>
        {plan !== "free" && (
          <Badge variant="premium" className="capitalize">
            {plan}
          </Badge>
        )}
      </div>
      <nav className="mt-6 flex flex-col gap-1">
        {dashboardNav.map((item) => {
          const Icon = icons[item.href] ?? LayoutGrid;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-surface hover:text-ink",
                active && "bg-surface text-ink",
              )}
            >
              <Icon className="size-4" />
              {t(item.labelKey)}
            </Link>
          );
        })}
        {hasAtLeastRole(user.role, "admin") && (
          <Link
            href="/admin/users"
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-surface hover:text-ink",
              pathname.startsWith("/admin") && "bg-surface text-ink",
            )}
          >
            <ShieldCheck className="size-4" />
            Admin
          </Link>
        )}
      </nav>

      <div className="mt-auto space-y-3 border-t border-border pt-4">
        <div className="flex items-center gap-2.5 px-1">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent-2 text-xs font-semibold text-accent-ink">
            {(user.name ?? user.email ?? "?").slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-ink">{user.name ?? user.email}</p>
            <p className="truncate text-xs capitalize text-ink-faint">{user.role}</p>
          </div>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-surface hover:text-ink"
        >
          <LogOut className="size-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}

"use client";

import { useTranslations } from "next-intl";
import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import type { Session } from "next-auth";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";

export function SiteHeaderAuth({ user }: { user?: Session["user"] }) {
  const t = useTranslations();

  if (!user) {
    return (
      <>
        <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
          <Link href="/login">{t("nav.login")}</Link>
        </Button>
        <Button asChild size="sm">
          <Link href="/register">{t("nav.signup")}</Link>
        </Button>
      </>
    );
  }

  return (
    <>
      <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
        <Link href="/dashboard">{t("nav.dashboard")}</Link>
      </Button>
      <Link
        href="/dashboard"
        aria-label={t("nav.dashboard")}
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent-2 text-xs font-semibold text-accent-ink"
      >
        {(user.name ?? user.email ?? "?").slice(0, 1).toUpperCase()}
      </Link>
      <Button
        variant="ghost"
        size="icon"
        aria-label={t("nav.signOut")}
        onClick={() => signOut({ callbackUrl: "/" })}
      >
        <LogOut className="size-4" />
      </Button>
    </>
  );
}

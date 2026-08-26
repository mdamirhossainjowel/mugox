"use client";

import { useTranslations } from "next-intl";
import { Sparkles } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/components/analytics/analytics";

/** Shown when a free-tier visitor hits (or is close to) their daily limit. Reusable across every tool. */
export function UsageLimitBanner({ remaining, limit }: { remaining: number; limit: number }) {
  const t = useTranslations("tools.common");
  const atLimit = remaining <= 0;

  return (
    <div className="flex flex-col items-start gap-3 rounded-xl border border-premium/30 bg-premium/10 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2.5 text-sm text-ink">
        <Sparkles className="size-4 shrink-0 text-premium" />
        {atLimit
          ? t("limitReached", { limit })
          : t("limitRemaining", { remaining, limit })}
      </div>
      <Button
        asChild
        size="sm"
        variant="outline"
        onClick={() => trackEvent(atLimit ? "premium_clicked" : "upgrade_clicked")}
      >
        <Link href="/pricing">{t("upgradeCta")}</Link>
      </Button>
    </div>
  );
}

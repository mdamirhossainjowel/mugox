"use client";

import { useTranslations } from "next-intl";
import { ShoppingBag } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "./reveal";
import { trackEvent } from "@/components/analytics/analytics";

/** Section 6 — the /marketplace route already exists (as an honest
 * placeholder page), so this links there directly. No fake product data
 * or marketplace implementation is created here — the "coming soon" tone
 * comes through in copy, matching what /marketplace itself says. */
export function MarketplacePreview() {
  const t = useTranslations("home.marketplace");

  return (
    <section className="mx-auto max-w-4xl px-4 py-20">
      <Reveal>
        <div className="rounded-2xl border border-dashed border-border bg-surface/50 p-8 text-center sm:p-12">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-surface-raised">
            <ShoppingBag className="size-6 text-accent" />
          </div>
          <div className="mt-5 flex items-center justify-center gap-2">
            <p className="text-sm font-medium text-accent">{t("eyebrow")}</p>
            <Badge variant="outline">{t("comingSoonNote")}</Badge>
          </div>
          <h2 className="mt-2 text-balance font-display text-2xl font-semibold tracking-tight text-ink md:text-3xl">
            {t("title")}
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-balance text-ink-muted">{t("body")}</p>
          <div className="mt-7 flex justify-center">
            <Button
              asChild
              variant="outline"
              size="lg"
              onClick={() => trackEvent("marketplace_cta_click", { source: "homepage" })}
            >
              <Link href="/marketplace">{t("cta")}</Link>
            </Button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

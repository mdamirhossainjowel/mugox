"use client";

import { useTranslations } from "next-intl";
import { Wrench, Sparkles, GraduationCap, ShoppingBag, Crown, Rocket } from "lucide-react";
import { NavLink } from "@/components/shared/nav-link";
import { LEARN_URL, TRADE_URL } from "@/config/external-links.config";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "./reveal";
import { trackEvent } from "@/components/analytics/analytics";

/**
 * Section 2 — the MugoX ecosystem as premium cards. Cards link to real
 * existing routes where one exists; "Services" has no route yet, so it
 * renders a disabled "coming soon" card rather than a fake page/link.
 */
const cards = [
  { key: "tools", icon: Wrench, href: "/tools", external: false },
  { key: "ai", icon: Sparkles, href: "/tools/ai", external: false },
  { key: "learning", icon: GraduationCap, href: LEARN_URL, external: true },
  { key: "marketplace", icon: ShoppingBag, href: TRADE_URL, external: true },
  { key: "premium", icon: Crown, href: "/pricing", external: false },
  { key: "services", icon: Rocket, href: null, external: false },
] as const;

export function PlatformOverview() {
  const t = useTranslations("home.platform");

  return (
    <section className="mx-auto max-w-5xl px-4 py-24">
      <Reveal className="mx-auto max-w-xl text-center">
        <p className="text-sm font-medium text-accent">{t("eyebrow")}</p>
        <h2 className="mt-3 text-balance font-display text-3xl font-semibold tracking-tight text-ink md:text-4xl">
          {t("title")}
        </h2>
      </Reveal>

      <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ key, icon: Icon, href, external }, i) => {
          const content = (
            <>
              <div className="flex items-start justify-between">
                <div className="flex size-10 items-center justify-center rounded-lg bg-surface-raised">
                  <Icon className="size-5 text-accent" />
                </div>
                {!href && <Badge variant="outline">{t("comingSoon")}</Badge>}
              </div>
              <h3 className="mt-4 font-display text-base font-semibold text-ink">{t(`${key}.title`)}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{t(`${key}.description`)}</p>
            </>
          );

          return (
            <Reveal key={key} delay={(i % 3) * 0.08}>
              {href ? (
                <NavLink
                  href={href}
                  external={external}
                  onClick={() => trackEvent("tool_card_click", { source: "platform_overview", target: key })}
                  className="group flex h-full flex-col rounded-xl border border-border bg-surface p-6 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-accent/30 hover:shadow-[0_0_0_1px_color-mix(in_oklab,var(--color-accent)_25%,transparent),0_16px_32px_-12px_hsl(var(--shadow-color)/0.6)]"
                >
                  {content}
                </NavLink>
              ) : (
                <div className="flex h-full flex-col rounded-xl border border-dashed border-border bg-surface/50 p-6 opacity-70">
                  {content}
                </div>
              )}
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

"use client";

import { useTranslations } from "next-intl";
import * as Icons from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { categoryIcons } from "@/config/category-icons.config";
import { trackEvent } from "@/components/analytics/analytics";
import type { ToolCategory } from "@/types/tool";

/** Card linking to a /tools/[category] page — used on the tools directory
 * and the homepage's tools-category-preview section. Reads the same
 * `tools.common.categories` labels every tool page already uses. */
export function CategoryCard({ category, count }: { category: ToolCategory; count: number }) {
  const t = useTranslations("tools.common");
  const Icon = (Icons[categoryIcons[category] as keyof typeof Icons] as LucideIcon) ?? Icons.LayoutGrid;

  return (
    <Link
      href={`/tools/${category}`}
      onClick={() => trackEvent("tool_card_click", { category, source: "category_card" })}
      className="group flex flex-col rounded-xl border border-border bg-surface p-6 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-accent/30 hover:shadow-[0_0_0_1px_color-mix(in_oklab,var(--color-accent)_25%,transparent),0_16px_32px_-12px_hsl(var(--shadow-color)/0.6)]"
    >
      <div className="flex size-10 items-center justify-center rounded-lg bg-surface-raised">
        <Icon className="size-5 text-accent" />
      </div>
      <h3 className="mt-4 font-display text-base font-semibold text-ink">{t(`categories.${category}`)}</h3>
      <p className="mt-1.5 text-sm text-ink-muted">{t("toolCount", { count })}</p>
    </Link>
  );
}

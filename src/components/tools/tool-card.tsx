import { useTranslations } from "next-intl";
import * as Icons from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TrackedToolLink } from "@/components/tools/tracked-tool-link";
import type { ToolDefinition } from "@/types/tool";

/** Card used on the tools directory, category pages, "related tools",
 * and the homepage's featured-tools section. Stays a Server Component —
 * it receives the full ToolDefinition (including the non-serializable
 * loadComponent function) from other Server Components, so it must never
 * become a Client Component itself. Click analytics are delegated to
 * TrackedToolLink, a client component that only takes primitive props. */
export function ToolCard({
  tool,
  source = "tools_index",
}: {
  tool: ToolDefinition;
  source?: "tools_index" | "category_page" | "related_tools" | "featured";
}) {
  const t = useTranslations();
  const Icon = (Icons[tool.icon as keyof typeof Icons] as LucideIcon) ?? Icons.Wrench;

  return (
    <TrackedToolLink
      href={`/tools/${tool.category}/${tool.slug}`}
      slug={tool.slug}
      category={tool.category}
      source={source}
      className="group flex flex-col rounded-xl border border-border bg-surface p-6 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-accent/30 hover:shadow-[0_0_0_1px_color-mix(in_oklab,var(--color-accent)_25%,transparent),0_16px_32px_-12px_hsl(var(--shadow-color)/0.6)]"
    >
      <div className="flex items-start justify-between">
        <div className="flex size-10 items-center justify-center rounded-lg bg-surface-raised">
          <Icon className="size-5 text-accent" />
        </div>
        {tool.isPremium && (
          <Badge variant="premium" className="capitalize">
            {t("tools.common.premium")}
          </Badge>
        )}
      </div>
      <h3 className="mt-4 font-display text-base font-semibold text-ink">{t(`${tool.translationKey}.title`)}</h3>
      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-muted">
        {t(`${tool.translationKey}.description`)}
      </p>
    </TrackedToolLink>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import dynamic from "next/dynamic";
import { getTranslations } from "next-intl/server";
import { tools, getToolBySlug, getToolsByCategory, getIndexableLocales } from "@/config/tools.config";
import { routing } from "@/i18n/routing";
import { ToolPageShell } from "@/components/tools/tool-page-shell";
import { buildMetadata } from "@/lib/seo";
import { Skeleton } from "@/components/ui/skeleton";

export function generateStaticParams() {
  return tools.map((tool) => ({ category: tool.category, tool: tool.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; category: string; tool: string }>;
}): Promise<Metadata> {
  const { locale, category, tool: toolSlug } = await params;
  const tool = getToolBySlug(toolSlug);
  if (!tool || tool.category !== category) return {};

  const t = await getTranslations({ locale, namespace: tool.translationKey });
  const indexable = getIndexableLocales(tool, routing.locales, routing.defaultLocale);
  return buildMetadata({
    title: t("title"),
    description: t("description"),
    path: `/tools/${category}/${toolSlug}`,
    locale,
    noIndex: !indexable.includes(locale),
    alternateLocales: indexable,
  });
}

export default async function ToolPage({
  params,
}: {
  params: Promise<{ locale: string; category: string; tool: string }>;
}) {
  const { locale, category, tool: toolSlug } = await params;
  const tool = getToolBySlug(toolSlug);
  // Keeps /tools/pdf/word-counter (real tool, wrong category) a clean 404
  // rather than silently rendering it — the category segment is part of
  // the tool's canonical identity, not just a display grouping.
  if (!tool || tool.category !== category) notFound();

  // Page-view tracking happens client-side (ToolPageViewTracker inside
  // ToolPageShell) — see that component for why.

  const ToolComponent = dynamic(tool.loadComponent, {
    loading: () => <Skeleton className="h-96 w-full rounded-xl" />,
  });

  return (
    <ToolPageShell
      tool={tool}
      locale={locale}
      relatedTools={getToolsByCategory(tool.category, tool.slug)}
    >
      <ToolComponent />
    </ToolPageShell>
  );
}

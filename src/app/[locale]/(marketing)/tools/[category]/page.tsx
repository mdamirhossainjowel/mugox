import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getToolsByCategory, getAllCategorySummaries, isToolCategory, getToolBySlug, tools } from "@/config/tools.config";
import { ToolCard } from "@/components/tools/tool-card";
import { CategoryCard } from "@/components/tools/category-card";
import { BreadcrumbNav } from "@/components/tools/breadcrumb-nav";
import { CategoryPageViewTracker } from "@/components/tools/category-page-view-tracker";
import { Reveal } from "@/components/marketing/reveal";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";
import { buildMetadata } from "@/lib/seo";
import { siteConfig } from "@/config/site.config";
import type { ToolCategory } from "@/types/tool";

export function generateStaticParams() {
  // Real category segments, plus every legacy flat tool slug
  // (/tools/[slug] from before this restructure) so old links statically
  // resolve to a redirect instead of a 404. A slug never collides with a
  // real category name in this registry.
  const categoryParams = getAllCategorySummaries().map(({ category }) => ({ category }));
  const legacySlugParams = tools.map((tool) => ({ category: tool.slug }));
  return [...categoryParams, ...legacySlugParams];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}): Promise<Metadata> {
  const { locale, category } = await params;
  if (!isToolCategory(category)) return {};

  const tCommon = await getTranslations({ locale, namespace: "tools.common" });
  const tPage = await getTranslations({ locale, namespace: "tools.categoryPage" });
  const label = tCommon(`categories.${category}`);

  return buildMetadata({
    title: tPage("titleTemplate", { category: label }),
    description: tPage("descriptionTemplate", { category: label }),
    path: `/tools/${category}`,
    locale,
  });
}

export default async function ToolCategoryPage({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}) {
  const { category } = await params;
  if (!isToolCategory(category)) {
    // Legacy flat tool URL (/tools/[slug]) — redirect to the nested
    // category route rather than 404 so old bookmarked/indexed links
    // keep working. Anything that's neither a real category nor a known
    // tool slug is a genuine 404.
    const legacyTool = getToolBySlug(category);
    if (legacyTool) permanentRedirect(`/tools/${legacyTool.category}/${legacyTool.slug}`);
    notFound();
  }

  const categoryTools = getToolsByCategory(category);
  const otherCategories = getAllCategorySummaries().filter((c) => c.category !== category && c.count > 0);

  return (
    <CategoryLayout category={category} toolCount={categoryTools.length}>
      {categoryTools.length > 0 ? (
        <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categoryTools.map((tool, i) => (
            <Reveal key={tool.slug} delay={(i % 3) * 0.08}>
              <ToolCard tool={tool} source="category_page" />
            </Reveal>
          ))}
        </div>
      ) : (
        <CategoryEmptyState category={category} />
      )}

      {otherCategories.length > 0 && (
        <RelatedCategories category={category} otherCategories={otherCategories.map((c) => c.category)} />
      )}
    </CategoryLayout>
  );
}

async function CategoryLayout({
  category,
  toolCount,
  children,
}: {
  category: ToolCategory;
  toolCount: number;
  children: React.ReactNode;
}) {
  const tCommon = await getTranslations("tools.common");
  const tPage = await getTranslations("tools.categoryPage");
  const label = tCommon(`categories.${category}`);

  return (
    <>
      <CategoryPageViewTracker category={category} />
      <BreadcrumbJsonLd
        items={[
          { name: "MugoX", url: siteConfig.url },
          { name: tCommon("breadcrumbTools"), url: `${siteConfig.url}/tools` },
          { name: label, url: `${siteConfig.url}/tools/${category}` },
        ]}
      />
      <BreadcrumbNav items={[{ label: "MugoX", href: "/" }, { label: tCommon("breadcrumbTools"), href: "/tools" }, { label }]} />

      <section className="mx-auto max-w-5xl px-4 pb-8 pt-8 text-center">
        <Reveal className="mx-auto max-w-xl">
          <p className="text-sm font-medium text-accent">{tCommon("breadcrumbTools")}</p>
          <h1 className="mt-3 text-balance font-display text-4xl font-semibold tracking-tight text-ink md:text-5xl">
            {tPage("titleTemplate", { category: label })}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-balance text-ink-muted">
            {tPage("descriptionTemplate", { category: label })}
          </p>
          {toolCount > 0 && <p className="mt-2 text-sm text-ink-faint">{tCommon("toolCount", { count: toolCount })}</p>}
        </Reveal>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-24">{children}</section>
    </>
  );
}

async function CategoryEmptyState({ category }: { category: ToolCategory }) {
  const tCommon = await getTranslations("tools.common");
  const tPage = await getTranslations("tools.categoryPage");
  return (
    <Reveal className="mt-14 rounded-xl border border-dashed border-border bg-surface/50 p-10 text-center">
      <p className="text-ink-muted">{tPage("emptyState", { category: tCommon(`categories.${category}`) })}</p>
    </Reveal>
  );
}

async function RelatedCategories({ category, otherCategories }: { category: ToolCategory; otherCategories: ToolCategory[] }) {
  const tPage = await getTranslations("tools.categoryPage");
  const counts = getAllCategorySummaries();

  return (
    <div className="mt-20">
      <Reveal>
        <h2 className="font-display text-xl font-semibold tracking-tight text-ink">{tPage("otherCategories")}</h2>
      </Reveal>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {otherCategories
          .filter((c) => c !== category)
          .map((c, i) => (
            <Reveal key={c} delay={(i % 3) * 0.08}>
              <CategoryCard category={c} count={counts.find((s) => s.category === c)?.count ?? 0} />
            </Reveal>
          ))}
      </div>
    </div>
  );
}

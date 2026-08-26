import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { useTranslations } from "next-intl";
import { tools, getCategoriesWithTools } from "@/config/tools.config";
import { ToolCard } from "@/components/tools/tool-card";
import { CategoryCard } from "@/components/tools/category-card";
import { Reveal } from "@/components/marketing/reveal";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "tools.index" });
  return buildMetadata({ title: t("title"), description: t("description"), path: "/tools", locale });
}

export default function ToolsIndexPage() {
  const t = useTranslations("tools.index");
  const categories = getCategoriesWithTools();

  return (
    <>
      <section className="mx-auto max-w-5xl px-4 py-24">
        <Reveal className="mx-auto max-w-xl text-center">
          <p className="text-sm font-medium text-accent">MugoX</p>
          <h1 className="mt-3 text-balance font-display text-4xl font-semibold tracking-tight text-ink">
            {t("title")}
          </h1>
          <p className="mt-4 text-balance text-ink-muted">{t("description")}</p>
        </Reveal>

        {categories.length > 0 && (
          <div className="mt-14">
            <Reveal>
              <h2 className="font-display text-xl font-semibold tracking-tight text-ink">{t("categoriesTitle")}</h2>
            </Reveal>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map(({ category, count }, i) => (
                <Reveal key={category} delay={(i % 3) * 0.08}>
                  <CategoryCard category={category} count={count} />
                </Reveal>
              ))}
            </div>
          </div>
        )}

        <div className="mt-20">
          <Reveal>
            <h2 className="font-display text-xl font-semibold tracking-tight text-ink">{t("allToolsTitle")}</h2>
          </Reveal>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tools.map((tool, i) => (
              <Reveal key={tool.slug} delay={(i % 3) * 0.08}>
                <ToolCard tool={tool} source="tools_index" />
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

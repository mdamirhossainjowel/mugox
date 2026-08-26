import { useTranslations } from "next-intl";
import { getToolBySlug } from "@/config/tools.config";
import { ToolCard } from "@/components/tools/tool-card";
import { Reveal } from "./reveal";

/** Section 4 — a curated selection of existing tools, one representative
 * pick per major category. Slugs only — all metadata (title, description,
 * icon, translation) comes from the central tools registry via
 * getToolBySlug, never duplicated here. */
const featuredSlugs = [
  "image-compressor",
  "merge-pdf",
  "json-formatter",
  "word-counter",
  "background-remover",
  "bmi-calculator",
] as const;

export function FeaturedTools() {
  const t = useTranslations("home.featured");
  const featured = featuredSlugs.map(getToolBySlug).filter((tool): tool is NonNullable<typeof tool> => Boolean(tool));

  if (featured.length === 0) return null;

  return (
    <section className="mx-auto max-w-5xl px-4 py-24">
      <Reveal className="mx-auto max-w-xl text-center">
        <p className="text-sm font-medium text-accent">{t("eyebrow")}</p>
        <h2 className="mt-3 text-balance font-display text-3xl font-semibold tracking-tight text-ink md:text-4xl">
          {t("title")}
        </h2>
      </Reveal>

      <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {featured.map((tool, i) => (
          <Reveal key={tool.slug} delay={(i % 3) * 0.08}>
            <ToolCard tool={tool} source="featured" />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { CategoryCard } from "@/components/tools/category-card";
import { getCategoriesWithTools } from "@/config/tools.config";
import { Reveal } from "./reveal";

/** Section 3 — the major existing tool categories, each linking to
 * /tools/[category]. Reads the same registry-derived category summaries
 * the /tools directory and category pages use, so this never drifts out
 * of sync with what actually exists. */
export function ToolsCategoryPreview() {
  const t = useTranslations("home.categoriesPreview");
  const categories = getCategoriesWithTools();

  return (
    <section className="mx-auto max-w-5xl px-4 py-24">
      <Reveal className="mx-auto max-w-xl text-center">
        <p className="text-sm font-medium text-accent">{t("eyebrow")}</p>
        <h2 className="mt-3 text-balance font-display text-3xl font-semibold tracking-tight text-ink md:text-4xl">
          {t("title")}
        </h2>
      </Reveal>

      <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map(({ category, count }, i) => (
          <Reveal key={category} delay={(i % 3) * 0.08}>
            <CategoryCard category={category} count={count} />
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-10 flex justify-center">
        <Button asChild variant="outline">
          <Link href="/tools">
            {t("viewAll")}
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </Reveal>
    </section>
  );
}

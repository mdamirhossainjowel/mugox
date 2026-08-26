import { useTranslations } from "next-intl";
import { tools, getCategoriesWithTools } from "@/config/tools.config";
import { routing } from "@/i18n/routing";
import { Reveal } from "./reveal";

/** Real numbers computed from the tool registry / locale config — not
 * translated placeholder figures. Only the labels are translated; digits
 * don't need translation. */
export function Stats() {
  const t = useTranslations("home");

  const stats = [
    { label: t("statToolsLabel"), value: `${tools.length}+` },
    { label: t("statCategoriesLabel"), value: `${getCategoriesWithTools().length}` },
    { label: t("statLanguagesLabel"), value: `${routing.locales.length}` },
  ];

  return (
    <section className="mx-auto max-w-5xl px-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((stat, i) => (
          <Reveal key={stat.label} delay={i * 0.08}>
            <div className="rounded-xl border border-border bg-surface p-6 text-center">
              <p className="font-display text-2xl font-semibold tracking-tight text-ink">{stat.value}</p>
              <p className="mt-1 text-sm text-ink-muted">{stat.label}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

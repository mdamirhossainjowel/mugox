import { useTranslations } from "next-intl";
import { Layers, LayoutGrid, Globe2, Zap, TrendingUp } from "lucide-react";
import { Reveal } from "./reveal";

const pointIcons = [Layers, LayoutGrid, Globe2, Zap, TrendingUp] as const;

/** Section 8 — concise, visually strong summary of the platform's pitch. */
export function WhyMugox() {
  const t = useTranslations("home.why");
  const points = [1, 2, 3, 4, 5].map((n) => ({
    title: t(`point${n}Title`),
    body: t(`point${n}Body`),
    Icon: pointIcons[n - 1],
  }));

  return (
    <section className="mx-auto max-w-5xl px-4 py-24">
      <Reveal className="mx-auto max-w-xl text-center">
        <p className="text-sm font-medium text-accent">{t("eyebrow")}</p>
        <h2 className="mt-3 text-balance font-display text-3xl font-semibold tracking-tight text-ink md:text-4xl">
          {t("title")}
        </h2>
      </Reveal>

      <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {points.map(({ title, body, Icon }, i) => (
          <Reveal key={title} delay={(i % 3) * 0.08}>
            <div className="h-full rounded-xl border border-border bg-surface p-6">
              <div className="flex size-10 items-center justify-center rounded-lg bg-surface-raised">
                <Icon className="size-5 text-accent" />
              </div>
              <h3 className="mt-4 font-display text-base font-semibold text-ink">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

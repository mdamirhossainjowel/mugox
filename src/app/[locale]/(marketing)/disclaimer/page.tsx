import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AlertTriangle } from "lucide-react";
import { Reveal } from "@/components/marketing/reveal";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "disclaimer" });
  return buildMetadata({ title: t("title"), description: t("intro"), path: "/disclaimer", locale });
}

const categories = ["financial", "health", "ai", "educational", "general"] as const;

export default async function DisclaimerPage() {
  const t = await getTranslations("disclaimer");

  return (
    <section className="mx-auto max-w-2xl px-4 py-24">
      <Reveal>
        <p className="text-sm font-medium text-accent">{t("eyebrow")}</p>
        <h1 className="mt-3 text-balance font-display text-4xl font-semibold tracking-tight text-ink md:text-5xl">
          {t("title")}
        </h1>
        <p className="mt-3 text-sm text-ink-faint">{t("lastUpdated")}</p>
        <p className="mt-6 leading-relaxed text-ink-muted">{t("intro")}</p>
      </Reveal>

      <div className="mt-12 space-y-6">
        {categories.map((key, i) => (
          <Reveal key={key} delay={Math.min(i * 0.04, 0.2)}>
            <div className="flex gap-3 rounded-xl border border-border bg-surface p-5">
              <AlertTriangle className="mt-0.5 size-5 shrink-0 text-premium" />
              <div>
                <h2 className="font-display text-base font-semibold text-ink">{t(`categories.${key}.title`)}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{t(`categories.${key}.body`)}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

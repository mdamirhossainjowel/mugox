import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Wrench, GraduationCap, ShoppingBag, Crown } from "lucide-react";
import { Reveal } from "@/components/marketing/reveal";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });
  return buildMetadata({ title: t("title"), description: t("intro"), path: "/about", locale });
}

const pillars = [
  { key: "tools", icon: Wrench },
  { key: "learning", icon: GraduationCap },
  { key: "marketplace", icon: ShoppingBag },
  { key: "premium", icon: Crown },
] as const;

export default async function AboutPage() {
  const t = await getTranslations("about");

  return (
    <>
      <section className="mx-auto max-w-2xl px-4 pb-4 pt-24 text-center">
        <Reveal>
          <p className="text-sm font-medium text-accent">{t("eyebrow")}</p>
          <h1 className="mt-3 text-balance font-display text-4xl font-semibold tracking-tight text-ink md:text-5xl">
            {t("title")}
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-balance text-lg text-ink-muted">{t("intro")}</p>
        </Reveal>
      </section>

      <section className="mx-auto max-w-2xl px-4 py-16">
        <Reveal>
          <h2 className="font-display text-xl font-semibold tracking-tight text-ink">{t("whyTitle")}</h2>
          <p className="mt-3 leading-relaxed text-ink-muted">{t("whyBody")}</p>
        </Reveal>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-16">
        <Reveal className="text-center">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">{t("ecosystemTitle")}</h2>
        </Reveal>
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {pillars.map(({ key, icon: Icon }, i) => (
            <Reveal key={key} delay={(i % 2) * 0.08}>
              <div className="h-full rounded-xl border border-border bg-surface p-6">
                <div className="flex size-10 items-center justify-center rounded-lg bg-surface-raised">
                  <Icon className="size-5 text-accent" />
                </div>
                <h3 className="mt-4 font-display text-base font-semibold text-ink">{t(`pillars.${key}.title`)}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{t(`pillars.${key}.body`)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-2xl px-4 py-16">
        <Reveal>
          <h2 className="font-display text-xl font-semibold tracking-tight text-ink">{t("visionTitle")}</h2>
          <p className="mt-3 leading-relaxed text-ink-muted">{t("visionBody")}</p>
        </Reveal>
      </section>
    </>
  );
}

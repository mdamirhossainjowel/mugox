import { useTranslations } from "next-intl";
import { Check, Crown } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Reveal } from "./reveal";

/** Section 7 — uses the existing premium/subscription architecture only
 * by linking to it; no new billing or plan logic is introduced here. */
export function PremiumPreview() {
  const t = useTranslations("home.premium");
  const bullets = [t("bullet1"), t("bullet2"), t("bullet3"), t("bullet4")];

  return (
    <section className="mx-auto max-w-4xl px-4 py-20">
      <Reveal>
        <div className="glass-panel relative overflow-hidden rounded-2xl p-8 sm:p-12">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 opacity-40 [background:radial-gradient(45%_60%_at_80%_0%,color-mix(in_oklab,var(--color-premium)_28%,transparent),transparent)]"
          />
          <div className="flex size-12 items-center justify-center rounded-full bg-surface-raised">
            <Crown className="size-6 text-premium" />
          </div>
          <p className="mt-5 text-sm font-medium text-accent">{t("eyebrow")}</p>
          <h2 className="mt-2 text-balance font-display text-2xl font-semibold tracking-tight text-ink md:text-3xl">
            {t("title")}
          </h2>
          <p className="mt-3 max-w-lg text-balance text-ink-muted">{t("body")}</p>
          <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {bullets.map((bullet) => (
              <li key={bullet} className="flex items-start gap-2.5 text-sm text-ink-muted">
                <Check className="mt-0.5 size-4 shrink-0 text-success" />
                {bullet}
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <Button asChild size="lg">
              <Link href="/pricing">{t("cta")}</Link>
            </Button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

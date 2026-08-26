import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Reveal } from "./reveal";

/** Section 9 — final CTA. Uses its own title/button copy (distinct from
 * the hero) per the brief; footerCta is reused as the supporting line. */
export function FinalCta() {
  const t = useTranslations("home");

  return (
    <section className="mx-auto max-w-4xl px-4 py-20">
      <Reveal>
        <div className="glass-panel relative overflow-hidden rounded-2xl px-8 py-16 text-center shadow-ambient">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 animate-drift opacity-50 [background:radial-gradient(50%_60%_at_50%_0%,color-mix(in_oklab,var(--color-accent)_28%,transparent),transparent)]"
          />
          <h2 className="font-display text-3xl font-semibold tracking-tight text-ink md:text-4xl">
            {t("finalCtaTitle")}
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-balance text-ink-muted">{t("footerCta")}</p>
          <div className="mt-8 flex justify-center">
            <Button asChild size="lg">
              <Link href="/tools">
                {t("finalCtaButton")}
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

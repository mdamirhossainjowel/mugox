"use client";

import { useTranslations } from "next-intl";
import { ArrowRight, GraduationCap } from "lucide-react";
import { LEARN_URL } from "@/config/external-links.config";
import { Button } from "@/components/ui/button";
import { Reveal } from "./reveal";
import { trackEvent } from "@/components/analytics/analytics";

/** Section 5 — links to the learn.mymugox.com site. Per the brief, no new
 * lesson content is created here; this is a preview/CTA only. */
export function LearningPreview() {
  const t = useTranslations("home.learning");

  return (
    <section className="mx-auto max-w-4xl px-4 py-20">
      <Reveal>
        <div className="glass-panel rounded-2xl p-8 text-center sm:p-12">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-surface-raised">
            <GraduationCap className="size-6 text-accent" />
          </div>
          <p className="mt-5 text-sm font-medium text-accent">{t("eyebrow")}</p>
          <h2 className="mt-2 text-balance font-display text-2xl font-semibold tracking-tight text-ink md:text-3xl">
            {t("title")}
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-balance text-ink-muted">{t("body")}</p>
          <div className="mt-7 flex justify-center">
            <Button asChild size="lg" onClick={() => trackEvent("learning_cta_click", { source: "homepage" })}>
              <a href={LEARN_URL}>
                {t("cta")}
                <ArrowRight className="size-4" />
              </a>
            </Button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

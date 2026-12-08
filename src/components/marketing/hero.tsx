"use client";

import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import * as Icons from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { LEARN_URL } from "@/config/external-links.config";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { MagneticButton } from "@/components/shared/magnetic-button";
import { HeroParallaxLogo } from "@/components/brand/hero-parallax-logo";
import { trackEvent } from "@/components/analytics/analytics";
import { getToolBySlug } from "@/config/tools.config";

// Nine real tools spanning the main categories, for the hero preview
// panel below. Slugs only — title/icon/href all come from the registry
// via getToolBySlug, same as everywhere else tools are rendered.
const previewSlugs = [
  "image-compressor",
  "merge-pdf",
  "json-formatter",
  "word-counter",
  "background-remover",
  "bmi-calculator",
  "resize-image",
  "split-pdf",
  "base64-encoder",
] as const;

export function Hero() {
  const t = useTranslations("home");
  const tAll = useTranslations();
  const previewTools = previewSlugs.map(getToolBySlug).filter((tool): tool is NonNullable<typeof tool> => Boolean(tool));

  return (
    <section className="relative overflow-hidden px-4 pt-20 pb-28 md:pt-28">
      {/* Signature ambient moment — the one place this page spends its motion budget */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[640px] animate-drift opacity-70 [background:radial-gradient(45%_60%_at_30%_10%,color-mix(in_oklab,var(--color-accent)_32%,transparent),transparent),radial-gradient(40%_50%_at_75%_25%,color-mix(in_oklab,var(--color-accent-2)_26%,transparent),transparent)]"
      />

      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-8">
        <div className="text-center lg:text-left">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-1.5 rounded-full border border-border-strong bg-surface/60 px-3 py-1 text-xs font-medium text-ink-muted backdrop-blur"
          >
            <Sparkles className="size-3.5 text-accent" />
            {t("eyebrow")}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 text-balance font-display text-5xl font-semibold tracking-tight text-ink md:text-6xl lg:text-7xl"
          >
            {t("heroTitleLine1")}
            <br />
            <span className="text-gradient-accent">{t("heroTitleLine2")}</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto mt-6 max-w-xl text-balance text-lg text-ink-muted lg:mx-0"
          >
            {t("heroBody")}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start"
          >
            <MagneticButton>
              <Button asChild size="lg">
                <Link href="/tools">
                  {t("ctaPrimary")}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </MagneticButton>
            <Button asChild variant="outline" size="lg">
              <a href={LEARN_URL}>{t("ctaSecondary")}</a>
            </Button>
          </motion.div>
        </div>

        {/* The brand mark itself, large — the first thing a returning
            visitor recognizes before reading a word, per the brand's
            motion goal. */}
        <div className="flex justify-center lg:justify-end">
          <HeroParallaxLogo size={260} />
        </div>
      </div>

      {/* Floating product-shell preview — real tools now that they exist,
          rather than the abstract empty-tile placeholder this used to be
          before any tool was built. */}
    </section>
  );
}


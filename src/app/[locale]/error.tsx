"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/shared/logo";

export default function LocaleError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("errors");

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 px-4 text-center">
      <Logo />
      <div>
        <p className="font-mono text-sm text-ink-faint">500</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink">{t("serverErrorTitle")}</h1>
        <p className="mt-2 max-w-sm text-ink-muted">{t("serverErrorBody")}</p>
      </div>
      <Button onClick={() => reset()}>{t("serverErrorCta")}</Button>
    </div>
  );
}

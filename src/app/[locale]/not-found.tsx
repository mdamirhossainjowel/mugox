import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/shared/logo";

export default function NotFound() {
  const t = useTranslations("errors");

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 px-4 text-center">
      <Logo />
      <div>
        <p className="font-mono text-sm text-ink-faint">404</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink">{t("notFoundTitle")}</h1>
        <p className="mt-2 max-w-sm text-ink-muted">{t("notFoundBody")}</p>
      </div>
      <Button asChild>
        <Link href="/">{t("notFoundCta")}</Link>
      </Button>
    </div>
  );
}

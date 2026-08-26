import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { env } from "@/config/env";
import { AuthForm } from "@/features/auth/auth-form";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "auth" });
  return buildMetadata({ title: t("loginTitle"), description: t("loginBody"), path: "/login", locale, noIndex: true });
}

export default function LoginPage() {
  const t = useTranslations("auth");
  const googleEnabled = Boolean(env.AUTH_GOOGLE_ID && env.AUTH_GOOGLE_SECRET);
  return (
    <>
      <h1 className="text-center font-display text-2xl font-semibold tracking-tight text-ink">{t("loginTitle")}</h1>
      <p className="mt-1.5 text-center text-sm text-ink-muted">{t("loginBody")}</p>
      <div className="mt-8">
        <AuthForm mode="login" googleEnabled={googleEnabled} />
      </div>
    </>
  );
}

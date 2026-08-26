import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LegalPage } from "@/components/marketing/legal-page";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "privacy" });
  return buildMetadata({ title: t("title"), description: t("intro"), path: "/privacy", locale });
}

export default function PrivacyPage() {
  return <LegalPage namespace="privacy" sectionCount={13} />;
}

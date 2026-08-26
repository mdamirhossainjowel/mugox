import { useTranslations } from "next-intl";
import { PlaceholderPage, buildPlaceholderMetadata } from "@/components/marketing/placeholder-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildPlaceholderMetadata({ locale, path: "/marketplace", eyebrow: "Marketplace", titleKey: "marketplaceTitle", bodyKey: "marketplaceBody" });
}

export default function MarketplacePage() {
  const t = useTranslations("pages");
  return <PlaceholderPage eyebrow="Marketplace" title={t("marketplaceTitle")} body={t("marketplaceBody")} />;
}

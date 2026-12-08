import { useTranslations } from "next-intl";
import { PlaceholderPage, buildPlaceholderMetadata } from "@/components/marketing/placeholder-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildPlaceholderMetadata({ locale, path: "/docs", eyebrow: "Documentation", titleKey: "docsTitle", bodyKey: "docsBody", noIndex: true });
}

export default function DocsPage() {
  const t = useTranslations("pages");
  return <PlaceholderPage eyebrow="Documentation" title={t("docsTitle")} body={t("docsBody")} />;
}

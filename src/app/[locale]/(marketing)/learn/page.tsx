import { useTranslations } from "next-intl";
import { PlaceholderPage, buildPlaceholderMetadata } from "@/components/marketing/placeholder-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildPlaceholderMetadata({ locale, path: "/learn", eyebrow: "Learn", titleKey: "learnTitle", bodyKey: "learnBody" });
}

export default function LearnPage() {
  const t = useTranslations("pages");
  return <PlaceholderPage eyebrow="Learn" title={t("learnTitle")} body={t("learnBody")} />;
}

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { Hero } from "@/components/marketing/hero";
import { Stats } from "@/components/marketing/stats";
import { PlatformOverview } from "@/components/marketing/platform-overview";
import { ToolsCategoryPreview } from "@/components/marketing/tools-category-preview";
import { FeaturedTools } from "@/components/marketing/featured-tools";
import { LearningPreview } from "@/components/marketing/learning-preview";
import { MarketplacePreview } from "@/components/marketing/marketplace-preview";
import { PremiumPreview } from "@/components/marketing/premium-preview";
import { WhyMugox } from "@/components/marketing/why-mugox";
import { FinalCta } from "@/components/marketing/cta";
import { HomepageViewTracker } from "@/components/marketing/homepage-view-tracker";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "home" });
  return buildMetadata({
    title: `${t("heroTitleLine1")} ${t("heroTitleLine2")}`,
    description: t("heroBody"),
    path: "/",
    locale,
  });
}

// 1. Hero, 2. Platform overview, 3. Tools category preview, 4. Featured
// tools, 5. Learning preview, 6. Marketplace preview, 7. Premium,
// 8. Why MugoX, 9. Final CTA — per the homepage brief. Partners and
// Testimonials (old placeholder sections, not part of this brief's
// structure) are left out of the composed page; their components are
// untouched and available to re-add later if needed.
export default function HomePage() {
  return (
    <>
      <HomepageViewTracker />
      <Hero />
      <Stats />
      <PlatformOverview />
      <ToolsCategoryPreview />
      <FeaturedTools />
      <LearningPreview />
      <MarketplacePreview />
      <PremiumPreview />
      <WhyMugox />
      <FinalCta />
    </>
  );
}

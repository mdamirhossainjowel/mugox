import { useTranslations } from "next-intl";
import { Reveal } from "@/components/marketing/reveal";
import { buildPlaceholderMetadata } from "@/components/marketing/placeholder-page";
import { PricingPlans } from "@/features/premium/pricing-plans";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildPlaceholderMetadata({ locale, path: "/pricing", eyebrow: "Pricing", titleKey: "pricingTitle", bodyKey: "pricingBody" });
}

export default function PricingPage() {
  const t = useTranslations("pages");

  return (
    <section className="mx-auto max-w-5xl px-4 py-24">
      <Reveal className="mx-auto max-w-xl text-center">
        <p className="text-sm font-medium text-accent">Pricing</p>
        <h1 className="mt-3 text-balance font-display text-4xl font-semibold tracking-tight text-ink">
          {t("pricingTitle")}
        </h1>
        <p className="mt-4 text-balance text-ink-muted">{t("pricingBody")}</p>
      </Reveal>
      <div className="mt-14">
        <PricingPlans />
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Mail } from "lucide-react";
import { ContactForm } from "@/features/contact/contact-form";
import { Reveal } from "@/components/marketing/reveal";
import { buildMetadata } from "@/lib/seo";
import { siteConfig } from "@/config/site.config";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "contact" });
  return buildMetadata({ title: t("title"), description: t("description"), path: "/contact", locale });
}

export default async function ContactPage() {
  const t = await getTranslations("contact");

  return (
    <section className="mx-auto max-w-2xl px-4 py-24">
      <Reveal className="text-center">
        <p className="text-sm font-medium text-accent">{t("eyebrow")}</p>
        <h1 className="mt-3 text-balance font-display text-4xl font-semibold tracking-tight text-ink md:text-5xl">
          {t("title")}
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-balance text-ink-muted">{t("description")}</p>
      </Reveal>

      <Reveal delay={0.08} className="mt-6 flex items-center justify-center gap-2 text-sm text-ink-muted">
        <Mail className="size-4" />
        <a href={`mailto:${siteConfig.supportEmail}`} className="hover:text-ink hover:underline">
          {siteConfig.supportEmail}
        </a>
      </Reveal>

      <Reveal delay={0.16} className="mt-10">
        <ContactForm />
      </Reveal>
    </section>
  );
}

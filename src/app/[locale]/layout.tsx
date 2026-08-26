import type { Metadata } from "next";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing, isRtlLocale } from "@/i18n/routing";
import { RootProvider } from "@/providers/root-provider";
import { OrganizationJsonLd } from "@/components/seo/json-ld";
import { Analytics } from "@/components/analytics/analytics";
import { buildMetadata } from "@/lib/seo";
import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "home" });
  // Fallback only — every route under (marketing)/(auth)/(app) exports its
  // own generateMetadata with the correct path, title, and description.
  // This covers anything that doesn't (dynamic/edge-case routes).
  return buildMetadata({ title: t("heroTitleLine1") + " " + t("heroTitleLine2"), path: "/", locale });
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);

  return (
    <html lang={locale} dir={isRtlLocale(locale) ? "rtl" : "ltr"} suppressHydrationWarning className="h-full">
      <head>
      <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5610861089372226"
     crossorigin="anonymous"></script>
        <OrganizationJsonLd />
      </head>
      <body className="min-h-full antialiased font-body">
        <NextIntlClientProvider>
          <RootProvider>{children}</RootProvider>
        </NextIntlClientProvider>
        <Analytics />
      </body>
    </html>
  );
}

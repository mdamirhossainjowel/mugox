import type { Metadata } from "next";
import { siteConfig } from "@/config/site.config";
import { routing } from "@/i18n/routing";

/**
 * SEO Layer
 * One helper every page's generateMetadata() goes through, so title
 * templates, OG/Twitter defaults, canonical URLs, and hreflang alternates
 * stay consistent without every page hand-rolling the Metadata object.
 *
 * `path` is the LOCALE-FREE path (e.g. "/pricing", not "/fr/pricing") —
 * this function builds the correctly-prefixed canonical + all locale
 * alternates itself, matching the "as-needed" prefix strategy in
 * i18n/routing.ts (default locale unprefixed, every other locale prefixed).
 */

function localizedPath(path: string, locale: string): string {
  const suffix = path === "/" ? "" : path;
  return locale === routing.defaultLocale ? suffix || "/" : `/${locale}${suffix}`;
}

export function buildMetadata({
  title,
  description,
  path = "/",
  locale = routing.defaultLocale,
  noIndex = false,
  alternateLocales,
}: {
  title: string;
  description?: string;
  path?: string;
  locale?: string;
  noIndex?: boolean;
  /** Locales that get an hreflang entry. Defaults to all; pass fewer when some translations aren't indexable yet. */
  alternateLocales?: readonly string[];
}): Metadata {
  const url = new URL(localizedPath(path, locale), siteConfig.url).toString();
  const desc = description ?? siteConfig.description;

  const languageAlternates: Record<string, string> = {};
  for (const l of alternateLocales ?? routing.locales) {
    languageAlternates[l] = new URL(localizedPath(path, l), siteConfig.url).toString();
  }
  languageAlternates["x-default"] = new URL(localizedPath(path, routing.defaultLocale), siteConfig.url).toString();

  return {
    metadataBase: new URL(siteConfig.url),
    title: { absolute: `${title} — ${siteConfig.name}` },
    description: desc,
    alternates: { canonical: url, languages: languageAlternates },
    robots: noIndex ? { index: false, follow: false } : { index: true, follow: true },
    icons: {
      icon: [
        { url: "/favicon.ico" },
        { url: "/icon.svg", type: "image/svg+xml" },
      ],
      apple: "/apple-icon.png",
    },
    openGraph: {
      title,
      description: desc,
      url,
      siteName: siteConfig.name,
      locale,
      type: "website",
      images: [{ url: siteConfig.ogImage }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: desc,
      images: [siteConfig.ogImage],
      site: siteConfig.social.twitter,
    },
  };
}

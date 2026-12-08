import { getTranslations } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { Reveal } from "./reveal";

/** Shared metadata builder for the six placeholder marketing pages below —
 * keeps each page.tsx's generateMetadata to a one-line call. */
export async function buildPlaceholderMetadata({
  locale,
  path,
  eyebrow,
  titleKey,
  bodyKey,
  noIndex = false,
}: {
  locale: string;
  path: string;
  eyebrow: string;
  /** Pages with no real content yet stay out of the index. */
  noIndex?: boolean;
  titleKey:
    | "aboutTitle"
    | "contactTitle"
    | "pricingTitle"
    | "docsTitle"
    | "privacyTitle"
    | "termsTitle"
    | "learnTitle"
    | "marketplaceTitle";
  bodyKey:
    | "aboutBody"
    | "contactBody"
    | "pricingBody"
    | "docsBody"
    | "privacyBody"
    | "termsBody"
    | "learnBody"
    | "marketplaceBody";
}) {
  const t = await getTranslations({ locale, namespace: "pages" });
  return buildMetadata({ title: `${eyebrow} — ${t(titleKey)}`, description: t(bodyKey), path, locale, noIndex });
}

/** Shared shell for the marketing pages that intentionally carry no real
 * content yet (About, Contact, Pricing, Docs, Privacy, Terms). */
export function PlaceholderPage({ eyebrow, title, body }: { eyebrow: string; title: string; body: string }) {
  return (
    <section className="mx-auto max-w-2xl px-4 py-28 text-center">
      <Reveal>
        <p className="text-sm font-medium text-accent">{eyebrow}</p>
        <h1 className="mt-3 text-balance font-display text-4xl font-semibold tracking-tight text-ink">{title}</h1>
        <p className="mt-4 text-balance text-ink-muted">{body}</p>
      </Reveal>
    </section>
  );
}

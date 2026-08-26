import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/marketing/reveal";

/** Renders a legal document: eyebrow, title, last-updated line, intro, then
 * a fixed-count list of {heading, body} sections — same indexed-key
 * convention ToolPageShell uses for howTo/features/faq, rather than
 * introducing a new t.raw() pattern for this one page type. */
export async function LegalPage({ namespace, sectionCount }: { namespace: "privacy" | "terms"; sectionCount: number }) {
  const t = await getTranslations(namespace);

  const sections = Array.from({ length: sectionCount }, (_, i) => ({
    heading: t(`sections.${i}.heading`),
    body: t(`sections.${i}.body`),
  }));

  return (
    <section className="mx-auto max-w-2xl px-4 py-24">
      <Reveal>
        <p className="text-sm font-medium text-accent">{t("eyebrow")}</p>
        <h1 className="mt-3 text-balance font-display text-4xl font-semibold tracking-tight text-ink md:text-5xl">
          {t("title")}
        </h1>
        <p className="mt-3 text-sm text-ink-faint">{t("lastUpdated")}</p>
        <p className="mt-6 leading-relaxed text-ink-muted">{t("intro")}</p>
      </Reveal>

      <div className="mt-12 space-y-10">
        {sections.map((section, i) => (
          <Reveal key={i} delay={Math.min(i * 0.02, 0.2)}>
            <h2 className="font-display text-lg font-semibold tracking-tight text-ink">{section.heading}</h2>
            <div className="mt-2.5 space-y-3">
              {section.body.split("\n\n").map((paragraph, pi) => (
                <p key={pi} className="leading-relaxed text-ink-muted">
                  {paragraph}
                </p>
              ))}
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

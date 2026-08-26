import { useTranslations } from "next-intl";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { Reveal } from "@/components/marketing/reveal";
import { ToolCard } from "@/components/tools/tool-card";
import { ToolPageViewTracker } from "@/components/tools/tool-page-view-tracker";
import { BreadcrumbNav } from "@/components/tools/breadcrumb-nav";
import { BreadcrumbJsonLd, ToolJsonLd } from "@/components/seo/json-ld";
import { Link } from "@/i18n/navigation";
import { getPostsLinkingToTool } from "@/config/blog.config";
import { siteConfig } from "@/config/site.config";
import type { ToolDefinition } from "@/types/tool";

/** Small link card for the "From the blog" section — reads its own title
 * from blog.posts.<slug>.title, no props beyond the slug it needs. */
function BlogPostLink({ slug, category }: { slug: string; category: string }) {
  const t = useTranslations(`blog.posts.${slug}`);
  return (
    <Link
      href={`/blog/${slug}`}
      className="group flex items-center justify-between gap-4 rounded-xl border border-border bg-surface px-5 py-4 transition-colors hover:border-accent/30"
    >
      <div>
        <span className="text-xs font-medium text-ink-faint">{category}</span>
        <p className="mt-0.5 font-medium text-ink">{t("title")}</p>
      </div>
      <ArrowRight className="size-4 shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
    </Link>
  );
}

/**
 * Shared SEO content shell every tool page renders around its interactive
 * component: breadcrumb, hero, the tool itself (passed as children), how-
 * to-use steps, features, FAQ, and related tools. New tools get all of
 * this for free — they only supply the translation namespace and the
 * interactive component.
 */
export function ToolPageShell({
  tool,
  locale,
  howToStepCount,
  featureCount,
  faqCount,
  relatedTools,
  children,
}: {
  tool: ToolDefinition;
  locale: string;
  howToStepCount: number;
  featureCount: number;
  faqCount: number;
  relatedTools: ToolDefinition[];
  children: React.ReactNode;
}) {
  const t = useTranslations(tool.translationKey);
  const tCommon = useTranslations("tools.common");
  const url = `${siteConfig.url}${locale === "en" ? "" : `/${locale}`}/tools/${tool.category}/${tool.slug}`;

  const faq = Array.from({ length: faqCount }, (_, i) => ({
    question: t(`faq.${i}.question`),
    answer: t(`faq.${i}.answer`),
  }));

  return (
    <>
      <ToolPageViewTracker slug={tool.slug} />
      <ToolJsonLd name={t("title")} description={t("description")} url={url} isPremium={tool.isPremium} faq={faq} />
      <BreadcrumbJsonLd
        items={[
          { name: "MugoX", url: siteConfig.url },
          { name: tCommon("breadcrumbTools"), url: `${siteConfig.url}/tools` },
          { name: tCommon(`categories.${tool.category}`), url: `${siteConfig.url}/tools/${tool.category}` },
          { name: t("title"), url },
        ]}
      />
      <BreadcrumbNav
        items={[
          { label: "MugoX", href: "/" },
          { label: tCommon("breadcrumbTools"), href: "/tools" },
          { label: tCommon(`categories.${tool.category}`), href: `/tools/${tool.category}` },
          { label: t("title") },
        ]}
      />

      <section className="mx-auto max-w-3xl px-4 pb-8 pt-16 text-center">
        <Reveal>
          <p className="text-sm font-medium text-accent">{tCommon(`categories.${tool.category}`)}</p>
          <h1 className="mt-3 text-balance font-display text-4xl font-semibold tracking-tight text-ink md:text-5xl">
            {t("title")}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-balance text-ink-muted">{t("description")}</p>
        </Reveal>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-20">{children}</section>

      <section className="mx-auto max-w-3xl px-4 py-16">
        <Reveal>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">{tCommon("howToUse")}</h2>
        </Reveal>
        <ol className="mt-6 space-y-4">
          {Array.from({ length: howToStepCount }, (_, i) => (
            <Reveal key={i} delay={i * 0.06}>
              <li className="flex gap-4">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-raised text-sm font-medium text-accent">
                  {i + 1}
                </span>
                <p className="pt-0.5 text-ink-muted">{t(`howTo.${i}`)}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-16">
        <Reveal>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">{tCommon("features")}</h2>
        </Reveal>
        <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {Array.from({ length: featureCount }, (_, i) => (
            <Reveal key={i} delay={i * 0.06}>
              <li className="flex items-start gap-2.5 text-sm text-ink-muted">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                {t(`features.${i}`)}
              </li>
            </Reveal>
          ))}
        </ul>
      </section>

      {faqCount > 0 && (
        <section className="mx-auto max-w-3xl px-4 py-16">
          <Reveal>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">{tCommon("faqTitle")}</h2>
          </Reveal>
          <div className="mt-6 space-y-6">
            {faq.map((item, i) => (
              <Reveal key={i} delay={i * 0.06}>
                <div>
                  <h3 className="font-medium text-ink">{item.question}</h3>
                  <p className="mt-1.5 text-sm text-ink-muted">{item.answer}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {relatedTools.length > 0 && (
        <section className="mx-auto max-w-5xl px-4 py-16">
          <Reveal>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">{tCommon("relatedTools")}</h2>
          </Reveal>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {relatedTools.map((related, i) => (
              <Reveal key={related.slug} delay={i * 0.06}>
                <ToolCard tool={related} source="related_tools" />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {(() => {
        const posts = getPostsLinkingToTool(tool.slug);
        if (posts.length === 0) return null;
        return (
          <section className="mx-auto max-w-3xl px-4 py-16">
            <Reveal>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">{tCommon("fromTheBlog")}</h2>
            </Reveal>
            <div className="mt-6 space-y-3">
              {posts.map((post, i) => (
                <Reveal key={post.slug} delay={i * 0.06}>
                  <BlogPostLink slug={post.slug} category={post.category} />
                </Reveal>
              ))}
            </div>
          </section>
        );
      })()}
    </>
  );
}

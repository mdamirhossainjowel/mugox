import { useTranslations } from "next-intl";
import { CheckCircle2, ArrowRight, Lightbulb } from "lucide-react";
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

interface UseCase {
  title: string;
  text: string;
}

interface FaqItem {
  question: string;
  answer: string;
}

/**
 * Shared content shell every tool page renders around its interactive
 * component: breadcrumb, hero, the tool itself (passed as children), then
 * the written guide — about, how-to, features, use cases, tips, FAQ — and
 * related tools. Every section is driven by the tool's own translation
 * namespace and its length is whatever the messages contain, so a tool can
 * carry as much real guidance as it needs; sections a tool doesn't define
 * simply don't render. Only `title` and `description` are required.
 */
export function ToolPageShell({
  tool,
  locale,
  relatedTools,
  children,
}: {
  tool: ToolDefinition;
  locale: string;
  relatedTools: ToolDefinition[];
  children: React.ReactNode;
}) {
  const t = useTranslations(tool.translationKey);
  const tCommon = useTranslations("tools.common");
  const url = `${siteConfig.url}${locale === "en" ? "" : `/${locale}`}/tools/${tool.category}/${tool.slug}`;

  const list = <T,>(key: string): T[] => (t.has(key) ? (t.raw(key) as T[]) : []);
  const about = list<string>("about");
  const howTo = list<string>("howTo");
  const features = list<string>("features");
  const useCases = list<UseCase>("useCases");
  const tips = list<string>("tips");
  const faq = list<FaqItem>("faq");

  return (
    <>
      <ToolPageViewTracker slug={tool.slug} />
      <ToolJsonLd
        name={t("title")}
        description={t("description")}
        url={url}
        isPremium={tool.isPremium}
        faq={faq}
        features={features}
        locale={locale}
      />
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

      {about.length > 0 && (
        <section className="mx-auto max-w-3xl px-4 py-12">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
            {t.has("aboutTitle") ? t("aboutTitle") : tCommon("aboutTitle")}
          </h2>
          <div className="mt-5 space-y-4 leading-relaxed text-ink-muted">
            {about.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        </section>
      )}

      {howTo.length > 0 && (
        <section className="mx-auto max-w-3xl px-4 py-12">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">{tCommon("howToUse")}</h2>
          <ol className="mt-6 space-y-4">
            {howTo.map((step, i) => (
              <li key={i} className="flex gap-4">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-raised text-sm font-medium text-accent">
                  {i + 1}
                </span>
                <p className="pt-0.5 text-ink-muted">{step}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {features.length > 0 && (
        <section className="mx-auto max-w-3xl px-4 py-12">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">{tCommon("features")}</h2>
          <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {features.map((feature, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-ink-muted">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                {feature}
              </li>
            ))}
          </ul>
        </section>
      )}

      {useCases.length > 0 && (
        <section className="mx-auto max-w-3xl px-4 py-12">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">{tCommon("useCasesTitle")}</h2>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {useCases.map((useCase, i) => (
              <div key={i} className="rounded-xl border border-border bg-surface p-5">
                <h3 className="font-medium text-ink">{useCase.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{useCase.text}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {tips.length > 0 && (
        <section className="mx-auto max-w-3xl px-4 py-12">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">{tCommon("tipsTitle")}</h2>
          <ul className="mt-6 space-y-3">
            {tips.map((tip, i) => (
              <li key={i} className="flex items-start gap-2.5 text-ink-muted">
                <Lightbulb className="mt-0.5 size-4 shrink-0 text-accent" />
                {tip}
              </li>
            ))}
          </ul>
        </section>
      )}

      {faq.length > 0 && (
        <section className="mx-auto max-w-3xl px-4 py-12">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">{tCommon("faqTitle")}</h2>
          <div className="mt-6 space-y-6">
            {faq.map((item, i) => (
              <div key={i}>
                <h3 className="font-medium text-ink">{item.question}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{item.answer}</p>
              </div>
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

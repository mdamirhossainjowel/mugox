import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, getFormatter } from "next-intl/server";
import { blogPosts, getBlogPost } from "@/config/blog.config";
import { getToolBySlug } from "@/config/tools.config";
import { BreadcrumbNav } from "@/components/tools/breadcrumb-nav";
import { ToolCard } from "@/components/tools/tool-card";
import { Reveal } from "@/components/marketing/reveal";
import { ArticleJsonLd, BreadcrumbJsonLd } from "@/components/seo/json-ld";
import { buildMetadata } from "@/lib/seo";
import { siteConfig } from "@/config/site.config";

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return {};

  const t = await getTranslations({ locale, namespace: `blog.posts.${slug}` });
  return buildMetadata({ title: t("title"), description: t("excerpt"), path: `/blog/${slug}`, locale });
}

export default async function BlogPostPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const t = await getTranslations(`blog.posts.${slug}`);
  const tBlog = await getTranslations("blog");
  const format = await getFormatter();

  const sections = Array.from({ length: post.sectionCount }, (_, i) => ({
    heading: t(`sections.${i}.heading`),
    body: t(`sections.${i}.body`),
  }));

  const relatedTools = post.relatedTools.map(getToolBySlug).filter((tool): tool is NonNullable<typeof tool> => Boolean(tool));
  const url = `${siteConfig.url}${locale === "en" ? "" : `/${locale}`}/blog/${slug}`;

  return (
    <>
      <ArticleJsonLd headline={t("title")} description={t("excerpt")} url={url} datePublished={post.publishedAt} />
      <BreadcrumbJsonLd
        items={[
          { name: "MugoX", url: siteConfig.url },
          { name: tBlog("index.title"), url: `${siteConfig.url}/blog` },
          { name: t("title"), url },
        ]}
      />
      <BreadcrumbNav items={[{ label: "MugoX", href: "/" }, { label: tBlog("index.title"), href: "/blog" }, { label: t("title") }]} />

      <article className="mx-auto max-w-2xl px-4 py-16">
        <Reveal>
          <span className="rounded-full bg-surface-raised px-2.5 py-0.5 text-xs font-medium text-ink-muted">
            {post.category}
          </span>
          <h1 className="mt-4 text-balance font-display text-3xl font-semibold tracking-tight text-ink md:text-4xl">
            {t("title")}
          </h1>
          <p className="mt-3 text-sm text-ink-faint">
            {tBlog("post.publishedLabel")}{" "}
            <time dateTime={post.publishedAt}>
              {format.dateTime(new Date(post.publishedAt), { month: "long", day: "numeric", year: "numeric" })}
            </time>
          </p>
          <p className="mt-6 text-lg leading-relaxed text-ink-muted">{t("intro")}</p>
        </Reveal>

        <div className="mt-10 space-y-8">
          {sections.map((section, i) => (
            <Reveal key={i} delay={Math.min(i * 0.04, 0.2)}>
              <h2 className="font-display text-xl font-semibold tracking-tight text-ink">{section.heading}</h2>
              <p className="mt-2.5 leading-relaxed text-ink-muted">{section.body}</p>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1} className="mt-10 border-t border-border pt-8">
          <p className="leading-relaxed text-ink-muted">{t("conclusion")}</p>
        </Reveal>
      </article>

      {relatedTools.length > 0 && (
        <section className="mx-auto max-w-2xl px-4 pb-24">
          <Reveal>
            <h2 className="font-display text-lg font-semibold tracking-tight text-ink">{tBlog("post.relatedToolsTitle")}</h2>
          </Reveal>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {relatedTools.map((tool, i) => (
              <Reveal key={tool.slug} delay={Math.min(i * 0.06, 0.2)}>
                <ToolCard tool={tool} source="related_tools" />
              </Reveal>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

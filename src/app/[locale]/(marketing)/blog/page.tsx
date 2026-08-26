import type { Metadata } from "next";
import { getTranslations, getFormatter } from "next-intl/server";
import { Reveal } from "@/components/marketing/reveal";
import { Link } from "@/i18n/navigation";
import { blogPosts } from "@/config/blog.config";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "blog.index" });
  return buildMetadata({ title: t("title"), description: t("description"), path: "/blog", locale });
}

export default async function BlogIndexPage() {
  const t = await getTranslations("blog");
  const format = await getFormatter();

  return (
    <section className="mx-auto max-w-5xl px-4 py-24">
      <Reveal className="mx-auto max-w-xl text-center">
        <p className="text-sm font-medium text-accent">MugoX</p>
        <h1 className="mt-3 text-balance font-display text-4xl font-semibold tracking-tight text-ink">
          {t("index.title")}
        </h1>
        <p className="mt-4 text-balance text-ink-muted">{t("index.description")}</p>
      </Reveal>

      <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {blogPosts.map((post, i) => (
          <Reveal key={post.slug} delay={(i % 3) * 0.08}>
            <Link
              href={`/blog/${post.slug}`}
              className="group flex h-full flex-col rounded-xl border border-border bg-surface p-6 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-accent/30 hover:shadow-[0_0_0_1px_color-mix(in_oklab,var(--color-accent)_25%,transparent),0_16px_32px_-12px_hsl(var(--shadow-color)/0.6)]"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-surface-raised px-2.5 py-0.5 text-xs font-medium text-ink-muted">
                  {post.category}
                </span>
                <time dateTime={post.publishedAt} className="text-xs text-ink-faint">
                  {format.dateTime(new Date(post.publishedAt), { month: "short", day: "numeric", year: "numeric" })}
                </time>
              </div>
              <h2 className="mt-4 font-display text-base font-semibold text-ink">{t(`posts.${post.slug}.title`)}</h2>
              <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-ink-muted">
                {t(`posts.${post.slug}.excerpt`)}
              </p>
              <span className="mt-4 text-sm font-medium text-accent">{t("index.readMore")} →</span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

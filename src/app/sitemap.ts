import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site.config";
import { routing } from "@/i18n/routing";
import { tools, getAllCategorySummaries, getIndexableLocales } from "@/config/tools.config";
import { blogPosts } from "@/config/blog.config";

const staticPaths = ["", "/about", "/contact", "/pricing", "/privacy", "/terms", "/disclaimer", "/tools", "/blog"];
const categoryPaths = getAllCategorySummaries()
  .filter((c) => c.count > 0)
  .map((c) => `/tools/${c.category}`);
const blogPaths = blogPosts.map((post) => `/blog/${post.slug}`);

function entry(path: string, locale: string): MetadataRoute.Sitemap[number] {
  return {
    url: `${siteConfig.url}${locale === routing.defaultLocale ? "" : `/${locale}`}${path}`,
    lastModified: new Date(),
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  const general = [...staticPaths, ...categoryPaths, ...blogPaths].flatMap((path) =>
    routing.locales.map((locale) => entry(path, locale)),
  );
  // Tool pages: a language is listed only once that tool has its full guide in it.
  const toolEntries = tools.flatMap((tool) =>
    getIndexableLocales(tool, routing.locales, routing.defaultLocale).map((locale) =>
      entry(`/tools/${tool.category}/${tool.slug}`, locale),
    ),
  );
  return [...general, ...toolEntries];
}

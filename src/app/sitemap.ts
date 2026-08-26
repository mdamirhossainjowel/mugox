import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site.config";
import { routing } from "@/i18n/routing";
import { tools, getAllCategorySummaries } from "@/config/tools.config";
import { blogPosts } from "@/config/blog.config";

const staticPaths = ["", "/about", "/contact", "/pricing", "/docs", "/privacy", "/terms", "/disclaimer", "/tools", "/learn", "/marketplace", "/blog"];
const categoryPaths = getAllCategorySummaries()
  .filter((c) => c.count > 0)
  .map((c) => `/tools/${c.category}`);
const toolPaths = tools.map((tool) => `/tools/${tool.category}/${tool.slug}`);
const blogPaths = blogPosts.map((post) => `/blog/${post.slug}`);

export default function sitemap(): MetadataRoute.Sitemap {
  return [...staticPaths, ...categoryPaths, ...toolPaths, ...blogPaths].flatMap((path) =>
    routing.locales.map((locale) => ({
      url: `${siteConfig.url}${locale === routing.defaultLocale ? "" : `/${locale}`}${path}`,
      lastModified: new Date(),
    })),
  );
}

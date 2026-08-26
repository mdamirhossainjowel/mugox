/**
 * Config System — blog posts
 * Curated editorial content, not user-generated — so this is a static
 * registry (like tools.config.ts) rather than a Prisma model. Post body
 * content lives in messages/en.json under `blog.posts.<slug>.*` (English
 * only for now, same documented fallback approach as Privacy/Terms).
 */

export interface BlogPost {
  slug: string;
  category: string;
  publishedAt: string; // ISO date
  /** Tool slugs this post links to, in the order they should appear. */
  relatedTools: string[];
  /** Number of {heading, body} sections under blog.posts.<slug>.sections in messages. */
  sectionCount: number;
}

export const blogPosts: BlogPost[] = [
  {
    slug: "how-to-compress-images-without-losing-quality",
    category: "Images",
    publishedAt: "2026-06-02",
    relatedTools: ["image-compressor", "resize-image"],
    sectionCount: 4,
  },
  {
    slug: "how-to-merge-pdf-files-online",
    category: "PDF",
    publishedAt: "2026-06-09",
    relatedTools: ["merge-pdf", "split-pdf"],
    sectionCount: 4,
  },
  {
    slug: "json-formatter-what-it-is-and-how-to-use-it",
    category: "Developer",
    publishedAt: "2026-06-16",
    relatedTools: ["json-formatter"],
    sectionCount: 4,
  },
  {
    slug: "base64-encoding-explained",
    category: "Developer",
    publishedAt: "2026-06-23",
    relatedTools: ["base64-encoder"],
    sectionCount: 4,
  },
  {
    slug: "jpg-vs-png-vs-webp-which-image-format-to-use",
    category: "Images",
    publishedAt: "2026-06-30",
    relatedTools: ["jpg-to-png", "convert-to-webp"],
    sectionCount: 4,
  },
  {
    slug: "simple-ways-to-reduce-pdf-file-size",
    category: "PDF",
    publishedAt: "2026-07-07",
    relatedTools: ["compress-pdf", "pdf-to-jpg"],
    sectionCount: 4,
  },
  {
    slug: "how-browser-based-tools-protect-your-privacy",
    category: "Privacy",
    publishedAt: "2026-07-14",
    relatedTools: ["image-compressor", "background-remover", "merge-pdf"],
    sectionCount: 4,
  },
  {
    slug: "free-online-tools-worth-bookmarking-for-everyday-productivity",
    category: "Productivity",
    publishedAt: "2026-07-21",
    relatedTools: ["word-counter", "pdf-to-word", "case-converter", "percentage-calculator"],
    sectionCount: 4,
  },
];

export function getBlogPost(slug: string): BlogPost | undefined {
  return blogPosts.find((p) => p.slug === slug);
}

/** Posts that link to a given tool, for the tool page's "from the blog" section. */
export function getPostsLinkingToTool(toolSlug: string): BlogPost[] {
  return blogPosts.filter((p) => p.relatedTools.includes(toolSlug));
}

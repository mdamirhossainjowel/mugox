export const TOOL_CATEGORIES = [
  "image",
  "pdf",
  "text",
  "developer",
  "converter",
  "calculator",
  "business",
  "ai",
  "other",
] as const;
export type ToolCategory = (typeof TOOL_CATEGORIES)[number];

export const TOOL_ACTIONS = [
  "page_view",
  "started",
  "completed",
  "failed",
  "download_clicked",
  "copy_clicked",
  "share_clicked",
  "premium_clicked",
  "upgrade_clicked",
] as const;
export type ToolAction = (typeof TOOL_ACTIONS)[number];

/**
 * Static registry entry — deployment-time metadata (name, icon, category,
 * translation keys) for a tool. This is the compile-time source of truth
 * (drives routing, nav, SEO) — see config/tools.config.ts. The DB `Tool`
 * row (same slug) is the runtime source of truth for analytics/usage
 * limits and holds nothing this type doesn't also describe, so the two
 * never disagree on shape, only on which one is authoritative for what.
 */
export interface ToolDefinition {
  slug: string;
  category: ToolCategory;
  icon: string; // lucide-react icon name
  isPremium: boolean;
  /**
   * True once the tool has its full written guide (about, how-to, use cases,
   * tips, FAQ) in every language. Until then only the default-language page
   * is indexed and listed in the sitemap: translated pages built from a thin
   * template read as low-value duplicates, so they stay out of search until
   * they carry real content of their own.
   */
  enhanced?: boolean;
  /** Namespace under messages/*.json, e.g. "tools.image_compressor". */
  translationKey: string;
  /** Dynamic import for the tool's interactive component — keeps each
   * /tools/[slug] page's bundle limited to that one tool's JS, so adding
   * the 50th tool never grows the 1st tool's page weight. */
  loadComponent: () => Promise<{ default: React.ComponentType }>;
}

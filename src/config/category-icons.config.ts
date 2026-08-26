import type { ToolCategory } from "@/types/tool";

/**
 * Config System — category icons
 * Presentation-only mapping (lucide-react icon name per category). Kept
 * separate from tools.config.ts because it's UI metadata about the
 * *category itself*, not about any one tool — category pages, the
 * homepage category preview, and the tools directory all read this one
 * map instead of hardcoding icons in three places.
 */
export const categoryIcons: Record<ToolCategory, string> = {
  image: "Image",
  pdf: "FileText",
  text: "AlignLeft",
  developer: "Code2",
  converter: "RefreshCw",
  calculator: "Calculator",
  business: "Briefcase",
  ai: "Sparkles",
  other: "LayoutGrid",
};

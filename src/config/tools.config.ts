import type { ToolDefinition } from "@/types/tool";
import { TOOL_CATEGORIES, type ToolCategory } from "@/types/tool";

/**
 * Config System — tools registry
 * The compile-time source of truth for every tool: what routes exist
 * (generateStaticParams reads this), what shows in nav/tools-index, and
 * what SEO metadata to build. Adding a new tool is one entry here plus
 * its own feature folder under features/tools/<slug> — nothing else in
 * the routing/SEO/nav layer needs to change.
 */
export const tools: ToolDefinition[] = [
  {
    slug: "image-compressor",
    category: "image",
    icon: "ImageDown",
    isPremium: false,
    enhanced: true,
    translationKey: "tools.image_compressor",
    loadComponent: () => import("@/features/tools/image-compressor/image-compressor-tool"),
  },
  {
    slug: "word-counter",
    category: "text",
    icon: "AlignLeft",
    isPremium: false,
    enhanced: true,
    translationKey: "tools.word_counter",
    loadComponent: () => import("@/features/tools/word-counter/word-counter-tool"),
  },
  {
    slug: "character-counter",
    category: "text",
    icon: "Hash",
    isPremium: false,
    translationKey: "tools.character_counter",
    loadComponent: () => import("@/features/tools/character-counter/character-counter-tool"),
  },
  {
    slug: "case-converter",
    category: "text",
    icon: "CaseSensitive",
    isPremium: false,
    translationKey: "tools.case_converter",
    loadComponent: () => import("@/features/tools/case-converter/case-converter-tool"),
  },
  {
    slug: "remove-duplicate-lines",
    category: "text",
    icon: "ListX",
    isPremium: false,
    translationKey: "tools.remove_duplicate_lines",
    loadComponent: () => import("@/features/tools/remove-duplicate-lines/remove-duplicate-lines-tool"),
  },
  {
    slug: "base64-encoder",
    category: "developer",
    icon: "Binary",
    isPremium: false,
    translationKey: "tools.base64_encoder",
    loadComponent: () => import("@/features/tools/base64-encoder/base64-encoder-tool"),
  },
  {
    slug: "json-formatter",
    category: "developer",
    icon: "Braces",
    isPremium: false,
    enhanced: true,
    translationKey: "tools.json_formatter",
    loadComponent: () => import("@/features/tools/json-formatter/json-formatter-tool"),
  },
  {
    slug: "bmi-calculator",
    category: "calculator",
    icon: "Activity",
    isPremium: false,
    translationKey: "tools.bmi_calculator",
    loadComponent: () => import("@/features/tools/bmi-calculator/bmi-calculator-tool"),
  },
  {
    slug: "age-calculator",
    category: "calculator",
    icon: "CalendarDays",
    isPremium: false,
    translationKey: "tools.age_calculator",
    loadComponent: () => import("@/features/tools/age-calculator/age-calculator-tool"),
  },
  {
    slug: "percentage-calculator",
    category: "calculator",
    icon: "Percent",
    isPremium: false,
    translationKey: "tools.percentage_calculator",
    loadComponent: () => import("@/features/tools/percentage-calculator/percentage-calculator-tool"),
  },
  {
    slug: "discount-calculator",
    category: "calculator",
    icon: "Tag",
    isPremium: false,
    translationKey: "tools.discount_calculator",
    loadComponent: () => import("@/features/tools/discount-calculator/discount-calculator-tool"),
  },
  {
    slug: "gst-vat-calculator",
    category: "calculator",
    icon: "Receipt",
    isPremium: false,
    translationKey: "tools.gst_vat_calculator",
    loadComponent: () => import("@/features/tools/gst-vat-calculator/gst-vat-calculator-tool"),
  },
  {
    slug: "loan-emi-calculator",
    category: "calculator",
    icon: "Banknote",
    isPremium: false,
    translationKey: "tools.loan_emi_calculator",
    loadComponent: () => import("@/features/tools/loan-emi-calculator/loan-emi-calculator-tool"),
  },
  {
    slug: "mortgage-calculator",
    category: "calculator",
    icon: "Landmark",
    isPremium: false,
    translationKey: "tools.mortgage_calculator",
    loadComponent: () => import("@/features/tools/mortgage-calculator/mortgage-calculator-tool"),
  },
  {
    slug: "salary-calculator",
    category: "calculator",
    icon: "Wallet",
    isPremium: false,
    translationKey: "tools.salary_calculator",
    loadComponent: () => import("@/features/tools/salary-calculator/salary-calculator-tool"),
  },
  {
    slug: "gpa-calculator",
    category: "calculator",
    icon: "GraduationCap",
    isPremium: false,
    translationKey: "tools.gpa_calculator",
    loadComponent: () => import("@/features/tools/gpa-calculator/gpa-calculator-tool"),
  },
  {
    slug: "cgpa-calculator",
    category: "calculator",
    icon: "GraduationCap",
    isPremium: false,
    translationKey: "tools.cgpa_calculator",
    loadComponent: () => import("@/features/tools/cgpa-calculator/cgpa-calculator-tool"),
  },
  {
    slug: "time-calculator",
    category: "calculator",
    icon: "Clock3",
    isPremium: false,
    translationKey: "tools.time_calculator",
    loadComponent: () => import("@/features/tools/time-calculator/time-calculator-tool"),
  },
  {
    slug: "resize-image",
    category: "image",
    icon: "Maximize",
    isPremium: false,
    translationKey: "tools.resize_image",
    loadComponent: () => import("@/features/tools/resize-image/resize-image-tool"),
  },
  {
    slug: "convert-to-webp",
    category: "image",
    icon: "FileImage",
    isPremium: false,
    translationKey: "tools.convert_to_webp",
    loadComponent: () => import("@/features/tools/convert-to-webp/convert-to-webp-tool"),
  },
  {
    slug: "jpg-to-png",
    category: "image",
    icon: "ImageUp",
    isPremium: false,
    translationKey: "tools.jpg_to_png",
    loadComponent: () => import("@/features/tools/jpg-to-png/jpg-to-png-tool"),
  },
  {
    slug: "background-remover",
    category: "image",
    icon: "Wand2",
    isPremium: false,
    translationKey: "tools.background_remover",
    loadComponent: () => import("@/features/tools/background-remover/background-remover-tool"),
  },
  {
    slug: "merge-pdf",
    category: "pdf",
    icon: "FilesIcon",
    isPremium: false,
    enhanced: true,
    translationKey: "tools.merge_pdf",
    loadComponent: () => import("@/features/tools/merge-pdf/merge-pdf-tool"),
  },
  {
    slug: "split-pdf",
    category: "pdf",
    icon: "Scissors",
    isPremium: false,
    enhanced: true,
    translationKey: "tools.split_pdf",
    loadComponent: () => import("@/features/tools/split-pdf/split-pdf-tool"),
  },
  {
    slug: "compress-pdf",
    category: "pdf",
    icon: "FileArchive",
    isPremium: false,
    enhanced: true,
    translationKey: "tools.compress_pdf",
    loadComponent: () => import("@/features/tools/compress-pdf/compress-pdf-tool"),
  },
  {
    slug: "rotate-pdf",
    category: "pdf",
    icon: "RotateCw",
    isPremium: false,
    translationKey: "tools.rotate_pdf",
    loadComponent: () => import("@/features/tools/rotate-pdf/rotate-pdf-tool"),
  },
  {
    slug: "delete-pdf-pages",
    category: "pdf",
    icon: "FileMinus",
    isPremium: false,
    enhanced: true,
    translationKey: "tools.delete_pdf_pages",
    loadComponent: () => import("@/features/tools/delete-pdf-pages/delete-pdf-pages-tool"),
  },
  {
    slug: "extract-pdf-pages",
    category: "pdf",
    icon: "FileOutput",
    isPremium: false,
    enhanced: true,
    translationKey: "tools.extract_pdf_pages",
    loadComponent: () => import("@/features/tools/extract-pdf-pages/extract-pdf-pages-tool"),
  },
  {
    slug: "images-to-pdf",
    category: "pdf",
    icon: "Images",
    isPremium: false,
    translationKey: "tools.images_to_pdf",
    loadComponent: () => import("@/features/tools/images-to-pdf/images-to-pdf-tool"),
  },
  {
    slug: "pdf-page-numbers",
    category: "pdf",
    icon: "Hash",
    isPremium: false,
    translationKey: "tools.pdf_page_numbers",
    loadComponent: () => import("@/features/tools/pdf-page-numbers/pdf-page-numbers-tool"),
  },
  {
    slug: "pdf-to-jpg",
    category: "pdf",
    icon: "FileImage",
    isPremium: false,
    enhanced: true,
    translationKey: "tools.pdf_to_jpg",
    loadComponent: () => import("@/features/tools/pdf-to-jpg/pdf-to-jpg-tool"),
  },
  {
    slug: "pdf-to-word",
    category: "pdf",
    icon: "FileType",
    isPremium: false,
    translationKey: "tools.pdf_to_word",
    loadComponent: () => import("@/features/tools/pdf-to-word/pdf-to-word-tool"),
  },
  {
    slug: "word-to-pdf",
    category: "pdf",
    icon: "FileType2",
    isPremium: false,
    translationKey: "tools.word_to_pdf",
    loadComponent: () => import("@/features/tools/word-to-pdf/word-to-pdf-tool"),
  },
  {
    slug: "pdf-ocr",
    category: "pdf",
    icon: "ScanText",
    isPremium: false,
    translationKey: "tools.pdf_ocr",
    loadComponent: () => import("@/features/tools/pdf-ocr/pdf-ocr-tool"),
  },
  {
    slug: "invoice-generator",
    category: "business",
    icon: "Receipt",
    isPremium: false,
    translationKey: "tools.invoice_generator",
    loadComponent: () => import("@/features/tools/invoice-generator/invoice-generator-tool"),
  },
  {
    slug: "word-formatter",
    category: "text",
    icon: "FileType",
    isPremium: false,
    translationKey: "tools.word_formatter",
    loadComponent: () => import("@/features/tools/word-formatter/word-formatter-tool"),
  },
];

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return tools.find((tool) => tool.slug === slug);
}

export function getToolsByCategory(category: string, excludeSlug?: string): ToolDefinition[] {
  return tools.filter((tool) => tool.category === category && tool.slug !== excludeSlug);
}

/**
 * Category directory layer — everything the /tools/[category] routes and
 * the homepage's category-preview section need, derived from the same
 * `tools` registry so category pages never duplicate tool metadata.
 */
export function isToolCategory(value: string): value is ToolCategory {
  return (TOOL_CATEGORIES as readonly string[]).includes(value);
}

export interface CategorySummary {
  category: ToolCategory;
  count: number;
}

/** All categories with at least one tool, ordered by tool count (most populated first). */
export function getCategoriesWithTools(): CategorySummary[] {
  return TOOL_CATEGORIES.map((category) => ({
    category,
    count: tools.filter((tool) => tool.category === category).length,
  }))
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count);
}

/** Every defined category, including ones with zero tools yet — used where
 * the full taxonomy should render (e.g. static params) rather than only
 * populated categories. */
export function getAllCategorySummaries(): CategorySummary[] {
  return TOOL_CATEGORIES.map((category) => ({
    category,
    count: tools.filter((tool) => tool.category === category).length,
  }));
}

/** Locales whose version of this tool's page may be indexed (see ToolDefinition.enhanced). */
export function getIndexableLocales(tool: ToolDefinition, allLocales: readonly string[], defaultLocale: string): readonly string[] {
  return tool.enhanced ? allLocales : [defaultLocale];
}

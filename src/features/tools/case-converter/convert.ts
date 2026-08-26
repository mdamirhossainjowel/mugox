export type CaseKind = "upper" | "lower" | "title" | "sentence" | "camel" | "snake" | "kebab";

export const CASE_KINDS: CaseKind[] = ["upper", "lower", "title", "sentence", "camel", "snake", "kebab"];

const CONVERTERS: Record<CaseKind, (t: string) => string> = {
  upper: (t) => t.toUpperCase(),
  lower: (t) => t.toLowerCase(),
  title: (t) => t.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()),
  sentence: (t) => (t ? t.charAt(0).toUpperCase() + t.slice(1).toLowerCase() : t),
  camel: (t) => t.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (_, c: string) => c.toUpperCase()),
  snake: (t) =>
    t
      .toLowerCase()
      .replace(/\s+/g, "_")
      .replace(/[^a-zA-Z0-9_]/g, ""),
  kebab: (t) =>
    t
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-zA-Z0-9-]/g, ""),
};

export function convertCase(text: string, kind: CaseKind): string {
  return CONVERTERS[kind](text);
}

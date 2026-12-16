/**
 * Page-range input shared by Split, Extract and Delete: "1-3, 5, 8-10".
 *
 * Built for a site read in 16 languages, so it accepts what people actually
 * type on their own keyboards: Arabic-Indic, Persian, Devanagari, Bengali and
 * full-width digits (١-٣, १-३, ১-৩, １-３), the comma variants used in Chinese,
 * Japanese and Arabic (， 、 ،), semicolons and line breaks as separators, and
 * en/em dashes as the range dash. "7-" means "page 7 to the end".
 */

export type PageRangeErrorCode = "empty" | "outsideRange" | "outsidePage" | "invalid" | "removesAll";

/** `code` and `params` let the UI show the message in the visitor's language. */
export class PageRangeError extends Error {
  constructor(
    public readonly code: PageRangeErrorCode,
    public readonly params: { part?: string; page?: number; total?: number } = {},
  ) {
    super(code);
  }
}

/** The code point of "0" in each script that has its own decimal digits. */
const DIGIT_ZEROS = [
  0x30, 0x660, 0x6f0, 0x7c0, 0x966, 0x9e6, 0xa66, 0xae6, 0xb66, 0xbe6, 0xc66, 0xce6, 0xd66, 0xe50, 0xed0, 0xf20, 0x1040,
  0x17e0, 0x1810, 0xff10,
];

function digitValue(char: string): string {
  const cp = char.codePointAt(0) ?? 0;
  for (const zero of DIGIT_ZEROS) if (cp >= zero && cp <= zero + 9) return String(cp - zero);
  return char;
}

export function normalizeRangeInput(input: string): string {
  return input
    .replace(/\p{Nd}/gu, digitValue)
    .replace(/[\u3001\uff0c\u060c\u061b;\uff1b\n\r]/g, ",") // 、 ， ، ؛ ; ； and line breaks
    .replace(/[\u2010-\u2015\u2212\uff0d~\uff5e\u301c]/g, "-") // dash and minus variants, ~ ～ 〜
    .replace(/[\u00a0\u3000]/g, " ")
    .trim();
}

/** Each comma-separated part of the input as its own ascending list of zero-based page indices. */
function parseParts(input: string, totalPages: number): number[][] {
  const parts = normalizeRangeInput(input)
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) throw new PageRangeError("empty");

  return parts.map((part) => {
    const range = part.match(/^(\d+)\s*-\s*(\d+)$/);
    const openEnded = part.match(/^(\d+)\s*-$/);
    const single = part.match(/^(\d+)$/);

    let start: number;
    let end: number;
    if (range) {
      start = parseInt(range[1], 10);
      end = parseInt(range[2], 10);
      if (start > end) [start, end] = [end, start];
    } else if (openEnded) {
      start = parseInt(openEnded[1], 10);
      end = totalPages;
    } else if (single) {
      start = end = parseInt(single[1], 10);
    } else {
      throw new PageRangeError("invalid", { part });
    }

    if (start < 1 || start > totalPages || end > totalPages) {
      if (single) throw new PageRangeError("outsidePage", { page: start, total: totalPages });
      throw new PageRangeError("outsideRange", { part, total: totalPages });
    }
    const pages: number[] = [];
    for (let p = start; p <= end; p++) pages.push(p - 1);
    return pages;
  });
}

/** All pages named in the input, de-duplicated and in document order, as zero-based indices. */
export function parsePageRanges(input: string, totalPages: number): number[] {
  const all = new Set<number>();
  for (const part of parseParts(input, totalPages)) for (const page of part) all.add(page);
  return Array.from(all).sort((a, b) => a - b);
}

/** One group per comma-separated part, in the order entered (used to write each range to its own file). */
export function parsePageGroups(input: string, totalPages: number): number[][] {
  return parseParts(input, totalPages);
}

/** Shortest readable label for a set of pages: [0,1,2,4] -> "1-3_5". Used in output file names. */
export function pageLabel(indices: number[], padTo = 1): string {
  const pad = (n: number) => String(n).padStart(padTo, "0");
  const runs: string[] = [];
  let i = 0;
  while (i < indices.length) {
    let j = i;
    while (j + 1 < indices.length && indices[j + 1] === indices[j] + 1) j++;
    runs.push(i === j ? pad(indices[i] + 1) : `${pad(indices[i] + 1)}-${pad(indices[j] + 1)}`);
    i = j + 1;
  }
  const label = runs.join("_");
  return label.length > 40 ? `${label.slice(0, 37)}etc` : label;
}

/** The reverse of parsing: [0,1,2,4,7,8,9] -> "1-3, 5, 8-10". Used to keep the text box in step with clicked thumbnails. */
export function formatPageRanges(indices: number[]): string {
  const sorted = Array.from(new Set(indices)).sort((a, b) => a - b);
  const runs: string[] = [];
  let i = 0;
  while (i < sorted.length) {
    let j = i;
    while (j + 1 < sorted.length && sorted[j + 1] === sorted[j] + 1) j++;
    runs.push(i === j ? String(sorted[i] + 1) : `${sorted[i] + 1}-${sorted[j] + 1}`);
    i = j + 1;
  }
  return runs.join(", ");
}

/** Turns a PageRangeError into text in the visitor's language. `t` is the "tools.common" translator. */
export function rangeErrorMessage(
  error: PageRangeError,
  t: (key: string, values?: Record<string, string | number>) => string,
): string {
  const { part = "", page = 0, total = 0 } = error.params;
  switch (error.code) {
    case "empty":
      return t("rangeEmpty");
    case "outsideRange":
      return t("rangeOutsideRange", { part, total });
    case "outsidePage":
      return t("rangeOutsidePage", { page, total });
    case "removesAll":
      return t("rangeRemovesAll");
    default:
      return t("rangeInvalid", { part });
  }
}

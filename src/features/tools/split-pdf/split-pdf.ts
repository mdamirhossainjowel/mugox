import { PDFDocument } from "pdf-lib";
import JSZip from "jszip";
import { bytesToBlob } from "@/lib/tools/pdfjs-client";
import { pageLabel, parsePageGroups, parsePageRanges } from "@/lib/tools/page-ranges";
import { stripExtension } from "@/lib/tools/file-utils";

export type SplitMode = "extract" | "ranges" | "every";

export interface SplitOptions {
  /** Page-range text, used by "extract" and "ranges". */
  ranges: string;
  /** Pages per output file, used by "every". */
  perFile: number;
}

export interface SplitResult {
  blob: Blob;
  filename: string;
  isZip: boolean;
  /** Number of PDF files produced (inside the zip, when there is one). */
  files: number;
}

export interface SplitCancelToken {
  cancelled: boolean;
}

export class SplitCancelled extends Error {
  constructor() {
    super("cancelled");
  }
}

/**
 * Decides which pages go into which output file, as zero-based page indices.
 * Throws PageRangeError for bad input, so the UI can show it as the visitor types.
 *
 * - extract: every page named in the input goes into ONE file
 * - ranges:  each comma-separated part ("1-3, 4-6") becomes its OWN file
 * - every:   a new file every `perFile` pages (1 = one file per page)
 */
export function planSplit(mode: SplitMode, pageCount: number, options: SplitOptions): number[][] {
  if (mode === "extract") return [parsePageRanges(options.ranges, pageCount)];
  if (mode === "ranges") return parsePageGroups(options.ranges, pageCount);

  const size = Math.min(pageCount, Math.max(1, Math.floor(options.perFile) || 1));
  const groups: number[][] = [];
  for (let start = 0; start < pageCount; start += size) {
    groups.push(Array.from({ length: Math.min(size, pageCount - start) }, (_, i) => start + i));
  }
  return groups;
}

export async function splitPdf(
  source: PDFDocument,
  fileName: string,
  groups: number[][],
  onProgress: (current: number, total: number) => void,
  cancel?: SplitCancelToken,
): Promise<SplitResult> {
  const baseName = stripExtension(fileName);
  // Zero-pad page numbers so the files sort in page order (page-02 before page-10).
  const width = String(source.getPageCount()).length;

  const used = new Set<string>();
  const uniqueName = (label: string) => {
    let name = `${baseName}-${label}.pdf`;
    for (let n = 2; used.has(name); n++) name = `${baseName}-${label}-${n}.pdf`;
    used.add(name);
    return name;
  };

  const outputs: { name: string; bytes: Uint8Array }[] = [];
  for (let g = 0; g < groups.length; g++) {
    if (cancel?.cancelled) throw new SplitCancelled();
    onProgress(g + 1, groups.length);

    const group = groups[g];
    const out = await PDFDocument.create();
    (await out.copyPages(source, group)).forEach((page) => out.addPage(page));
    const label = group.length === 1 ? `page-${pageLabel(group, width)}` : `pages-${pageLabel(group, width)}`;
    outputs.push({ name: uniqueName(label), bytes: await out.save() });
  }

  if (outputs.length === 1) {
    return { blob: bytesToBlob(outputs[0].bytes, "application/pdf"), filename: outputs[0].name, isZip: false, files: 1 };
  }

  const zip = new JSZip();
  outputs.forEach((o) => zip.file(o.name, o.bytes));
  // PDFs are already compressed, so store them as-is: faster and no bigger.
  const blob = await zip.generateAsync({ type: "blob", compression: "STORE" });
  return { blob, filename: `${baseName}-split.zip`, isZip: true, files: outputs.length };
}

import { PDFDocument } from "pdf-lib";
import { loadPdfDocument, renderPageToBlob, bytesToBlob } from "@/lib/tools/pdfjs-client";

export type CompressionLevel = "low" | "medium" | "high";

/** Render resolution (dots per inch) and JPEG quality for each level. PDF pages are 72 points per inch. */
export const LEVEL_SETTINGS: Record<CompressionLevel, { dpi: number; quality: number }> = {
  low: { dpi: 150, quality: 0.85 },
  medium: { dpi: 120, quality: 0.72 },
  high: { dpi: 96, quality: 0.6 },
};

/**
 * Browsers cap canvas size (iOS Safari fails silently above ~16.7 million
 * pixels, producing blank pages). Oversized pages such as posters or
 * architectural drawings are rendered at a lower scale so they stay under it.
 */
const MAX_CANVAS_SIDE = 4096;
const MAX_CANVAS_PIXELS = 12_000_000;

export type CompressErrorCode = "password" | "invalid" | "cancelled";

export class CompressError extends Error {
  constructor(public readonly code: CompressErrorCode) {
    super(code);
  }
}

export interface CompressCancelToken {
  cancelled: boolean;
}

export interface CompressResult {
  blob: Blob;
  pageCount: number;
}

function renderScaleFor(widthPt: number, heightPt: number, dpi: number): number {
  const wanted = dpi / 72;
  const bySide = MAX_CANVAS_SIDE / Math.max(widthPt, heightPt);
  const byArea = Math.sqrt(MAX_CANVAS_PIXELS / (widthPt * heightPt));
  return Math.max(0.1, Math.min(wanted, bySide, byArea));
}

/**
 * Re-renders every page as a JPEG and rebuilds the PDF from those images.
 * Each output page keeps the ORIGINAL page size (in points), so the result
 * prints and displays at the same dimensions however sharp or soft the image.
 */
export async function compressPdf(
  file: File,
  level: CompressionLevel,
  onProgress: (page: number, total: number) => void,
  cancel?: CompressCancelToken,
): Promise<CompressResult> {
  const { dpi, quality } = LEVEL_SETTINGS[level];

  let source: Awaited<ReturnType<typeof loadPdfDocument>>;
  try {
    source = await loadPdfDocument(file);
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    throw new CompressError(name === "PasswordException" ? "password" : "invalid");
  }

  try {
    const pageCount = source.numPages;
    const output = await PDFDocument.create();

    for (let i = 1; i <= pageCount; i++) {
      if (cancel?.cancelled) throw new CompressError("cancelled");
      onProgress(i, pageCount);

      const page = await source.getPage(i);
      const { width, height } = page.getViewport({ scale: 1 }); // original size in points, rotation applied
      const scale = renderScaleFor(width, height, dpi);

      const blob = await renderPageToBlob(source, i, scale, "image/jpeg", quality);
      const image = await output.embedJpg(new Uint8Array(await blob.arrayBuffer()));

      const outPage = output.addPage([width, height]);
      outPage.drawImage(image, { x: 0, y: 0, width, height });
    }

    if (cancel?.cancelled) throw new CompressError("cancelled");
    const bytes = await output.save();
    return { blob: bytesToBlob(bytes, "application/pdf"), pageCount };
  } finally {
    // Free the worker-side copy of the document (can be tens of MB for big PDFs).
    void source.loadingTask.destroy();
  }
}

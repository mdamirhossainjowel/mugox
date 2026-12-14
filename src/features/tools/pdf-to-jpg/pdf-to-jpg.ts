import JSZip from "jszip";
import { loadPdfDocument, renderPageToBlob, safeRenderScale, pdfjsErrorKind } from "@/lib/tools/pdfjs-client";
import { pageLabel } from "@/lib/tools/page-ranges";
import { stripExtension } from "@/lib/tools/file-utils";

export type ImageOutputFormat = "jpeg" | "png";
export type Resolution = 1 | 2 | 3;

/** Dots per inch for each resolution choice (PDF pages are 72 points per inch). */
export const DPI_FOR: Record<Resolution, number> = { 1: 96, 2: 150, 3: 300 };

export type PdfImageErrorCode = "password" | "invalid" | "cancelled";

export class PdfImageError extends Error {
  constructor(public readonly code: PdfImageErrorCode) {
    super(code);
  }
}

export type OpenedPdf = Awaited<ReturnType<typeof loadPdfDocument>>;

export interface PdfToImageResult {
  blob: Blob;
  filename: string;
  isZip: boolean;
  /** Number of images produced. */
  count: number;
}

export interface CancelToken {
  cancelled: boolean;
}

export async function openPdf(file: File): Promise<OpenedPdf> {
  try {
    return await loadPdfDocument(file);
  } catch (error) {
    throw new PdfImageError(pdfjsErrorKind(error));
  }
}

/** Frees the worker-side copy of a PDF (can be tens of MB). Safe to call more than once. */
export function closePdf(pdf: OpenedPdf | null) {
  if (pdf) void pdf.loadingTask.destroy();
}

/**
 * Renders the chosen pages (zero-based indices) as JPG or PNG images.
 * One page gives a single image; several are bundled into a zip.
 */
export async function pdfToImages(
  pdf: OpenedPdf,
  fileName: string,
  pages: number[],
  format: ImageOutputFormat,
  resolution: Resolution,
  onProgress: (current: number, total: number) => void,
  cancel?: CancelToken,
): Promise<PdfToImageResult> {
  const mimeType = format === "jpeg" ? "image/jpeg" : "image/png";
  const ext = format === "jpeg" ? "jpg" : "png";
  const baseName = stripExtension(fileName);
  // Zero-pad page numbers so the files sort in page order (page-02 before page-10).
  const width = String(pdf.numPages).length;
  const dpi = DPI_FOR[resolution];

  const images: { name: string; blob: Blob }[] = [];
  for (let n = 0; n < pages.length; n++) {
    if (cancel?.cancelled) throw new PdfImageError("cancelled");
    onProgress(n + 1, pages.length);

    const pageNumber = pages[n] + 1;
    const page = await pdf.getPage(pageNumber);
    const size = page.getViewport({ scale: 1 }); // original size in points, rotation applied
    const scale = safeRenderScale(size.width, size.height, dpi);
    const blob = await renderPageToBlob(pdf, pageNumber, scale, mimeType, 0.92);
    images.push({ name: `${baseName}-page-${pageLabel([pages[n]], width)}.${ext}`, blob });
  }

  if (images.length === 1) {
    // A one-page PDF keeps the plain file name; a single chosen page says which page it is.
    const filename = pdf.numPages === 1 ? `${baseName}.${ext}` : images[0].name;
    return { blob: images[0].blob, filename, isZip: false, count: 1 };
  }

  const zip = new JSZip();
  images.forEach((image) => zip.file(image.name, image.blob));
  // JPG and PNG are already compressed, so store them as-is: faster and no bigger.
  const zipBlob = await zip.generateAsync({ type: "blob", compression: "STORE" });
  return { blob: zipBlob, filename: `${baseName}-images.zip`, isZip: true, count: images.length };
}

import { PDFDocument } from "pdf-lib";
import { loadPdfDocument, renderPageToBlob, bytesToBlob } from "@/lib/tools/pdfjs-client";

export type CompressionLevel = "low" | "medium" | "high";

export const LEVEL_SETTINGS: Record<CompressionLevel, { scale: number; quality: number }> = {
  low: { scale: 2, quality: 0.92 },
  medium: { scale: 1.5, quality: 0.75 },
  high: { scale: 1, quality: 0.55 },
};

export async function compressPdf(
  file: File,
  level: CompressionLevel,
  onProgress: (page: number, total: number) => void,
): Promise<Blob> {
  const { scale, quality } = LEVEL_SETTINGS[level];
  const srcPdf = await loadPdfDocument(file);
  const pageCount = srcPdf.numPages;
  const outPdf = await PDFDocument.create();

  for (let i = 1; i <= pageCount; i++) {
    onProgress(i, pageCount);
    const blob = await renderPageToBlob(srcPdf, i, scale, "image/jpeg", quality);
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const jpg = await outPdf.embedJpg(bytes);
    const page = outPdf.addPage([jpg.width, jpg.height]);
    page.drawImage(jpg, { x: 0, y: 0, width: jpg.width, height: jpg.height });
  }

  const outBytes = await outPdf.save();
  return bytesToBlob(outBytes, "application/pdf");
}

import JSZip from "jszip";
import { loadPdfDocument, renderPageToBlob } from "@/lib/tools/pdfjs-client";
import { stripExtension } from "@/lib/tools/file-utils";

export type ImageOutputFormat = "jpeg" | "png";
export const SCALE_FOR: Record<1 | 2 | 3, number> = { 1: 1, 2: 2, 3: 3 };

export interface PdfToImageResult {
  blob: Blob;
  filename: string;
  isZip: boolean;
  pageCount: number;
}

export async function pdfToImages(
  file: File,
  format: ImageOutputFormat,
  scale: 1 | 2 | 3,
  onProgress: (page: number, total: number) => void,
): Promise<PdfToImageResult> {
  const pdf = await loadPdfDocument(file);
  const pageCount = pdf.numPages;
  const mimeType = format === "jpeg" ? "image/jpeg" : "image/png";
  const ext = format === "jpeg" ? "jpg" : "png";
  const quality = 0.92;
  const baseName = stripExtension(file.name);

  const blobs: Blob[] = [];
  for (let i = 1; i <= pageCount; i++) {
    onProgress(i, pageCount);
    blobs.push(await renderPageToBlob(pdf, i, SCALE_FOR[scale], mimeType, quality));
  }

  if (blobs.length === 1) {
    return { blob: blobs[0], filename: `${baseName}.${ext}`, isZip: false, pageCount };
  }

  const zip = new JSZip();
  blobs.forEach((blob, i) => zip.file(`${baseName}-page-${i + 1}.${ext}`, blob));
  const zipBlob = await zip.generateAsync({ type: "blob" });
  return { blob: zipBlob, filename: `${baseName}-images.zip`, isZip: true, pageCount };
}

import { PDFDocument } from "pdf-lib";
import { bytesToBlob } from "@/lib/tools/pdfjs-client";

/** Copies the chosen pages (zero-based, in document order) into a new PDF. */
export async function extractPdfPages(source: PDFDocument, indices: number[]): Promise<Blob> {
  const out = await PDFDocument.create();
  (await out.copyPages(source, indices)).forEach((page) => out.addPage(page));
  return bytesToBlob(await out.save(), "application/pdf");
}

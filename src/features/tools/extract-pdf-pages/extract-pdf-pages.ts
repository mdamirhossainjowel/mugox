import { PDFDocument } from "pdf-lib";
import { bytesToBlob } from "@/lib/tools/pdfjs-client";
import { parsePageRanges } from "@/lib/tools/page-ranges";
import { loadEditablePdf } from "@/lib/tools/pdf-errors";

export async function getPdfPageCount(file: File): Promise<number> {
  return (await loadEditablePdf(file)).getPageCount();
}

export async function extractPdfPages(file: File, ranges: string, pageCount: number): Promise<Blob> {
  const indices = parsePageRanges(ranges, pageCount);
  const srcDoc = await loadEditablePdf(file);

  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(srcDoc, indices);
  copied.forEach((p) => outDoc.addPage(p));

  const outBytes = await outDoc.save();
  return bytesToBlob(outBytes, "application/pdf");
}

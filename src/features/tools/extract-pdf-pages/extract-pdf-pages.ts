import { PDFDocument } from "pdf-lib";
import { bytesToBlob } from "@/lib/tools/pdfjs-client";
import { parsePageRanges } from "@/lib/tools/page-ranges";

export async function getPdfPageCount(file: File): Promise<number> {
  const bytes = await file.arrayBuffer();
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  return doc.getPageCount();
}

export async function extractPdfPages(file: File, ranges: string, pageCount: number): Promise<Blob> {
  const indices = parsePageRanges(ranges, pageCount);
  const bytes = await file.arrayBuffer();
  const srcDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });

  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(srcDoc, indices);
  copied.forEach((p) => outDoc.addPage(p));

  const outBytes = await outDoc.save();
  return bytesToBlob(outBytes, "application/pdf");
}

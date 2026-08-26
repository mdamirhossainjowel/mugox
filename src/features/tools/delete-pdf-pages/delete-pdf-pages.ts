import { PDFDocument } from "pdf-lib";
import { bytesToBlob } from "@/lib/tools/pdfjs-client";
import { parsePageRanges } from "@/lib/tools/page-ranges";

export async function getPdfPageCount(file: File): Promise<number> {
  const bytes = await file.arrayBuffer();
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  return doc.getPageCount();
}

export async function deletePdfPages(file: File, ranges: string, pageCount: number): Promise<Blob> {
  const toRemove = parsePageRanges(ranges, pageCount);
  if (toRemove.length >= pageCount) {
    throw new Error("At least one page must remain — you can't remove every page.");
  }

  const bytes = await file.arrayBuffer();
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });

  // Remove highest indices first so earlier indices don't shift.
  const sortedDesc = [...toRemove].sort((a, b) => b - a);
  for (const index of sortedDesc) doc.removePage(index);

  const outBytes = await doc.save();
  return bytesToBlob(outBytes, "application/pdf");
}

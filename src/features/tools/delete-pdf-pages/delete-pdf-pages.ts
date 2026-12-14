import { bytesToBlob } from "@/lib/tools/pdfjs-client";
import { PageRangeError, parsePageRanges } from "@/lib/tools/page-ranges";
import { loadEditablePdf } from "@/lib/tools/pdf-errors";

export async function getPdfPageCount(file: File): Promise<number> {
  return (await loadEditablePdf(file)).getPageCount();
}

export async function deletePdfPages(file: File, ranges: string, pageCount: number): Promise<Blob> {
  const toRemove = parsePageRanges(ranges, pageCount);
  if (toRemove.length >= pageCount) {
    throw new PageRangeError("removesAll");
  }

  const doc = await loadEditablePdf(file);

  // Remove highest indices first so earlier indices don't shift.
  const sortedDesc = [...toRemove].sort((a, b) => b - a);
  for (const index of sortedDesc) doc.removePage(index);

  const outBytes = await doc.save();
  return bytesToBlob(outBytes, "application/pdf");
}

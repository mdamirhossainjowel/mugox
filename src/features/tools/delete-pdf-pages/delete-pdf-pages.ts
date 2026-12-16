import { PDFDocument } from "pdf-lib";
import { PageRangeError } from "@/lib/tools/page-ranges";
import { bytesToBlob } from "@/lib/tools/pdfjs-client";

/**
 * Returns a PDF without the pages in `toRemove` (zero-based).
 *
 * The kept pages are COPIED into a fresh document instead of calling
 * `removePage` on the original. `removePage` only unlinks the page: its text
 * and images stay inside the saved file as orphaned objects and can still be
 * recovered with a PDF tool. That is a real problem when someone deletes a
 * page to keep its contents private. Copying leaves the deleted pages behind.
 */
export async function deletePdfPages(source: PDFDocument, toRemove: number[]): Promise<Blob> {
  const remove = new Set(toRemove);
  const keep = Array.from({ length: source.getPageCount() }, (_, i) => i).filter((i) => !remove.has(i));
  if (keep.length === 0) throw new PageRangeError("removesAll");

  const out = await PDFDocument.create();
  (await out.copyPages(source, keep)).forEach((page) => out.addPage(page));
  return bytesToBlob(await out.save(), "application/pdf");
}

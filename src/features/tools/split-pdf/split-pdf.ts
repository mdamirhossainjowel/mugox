import { PDFDocument } from "pdf-lib";
import JSZip from "jszip";
import { bytesToBlob } from "@/lib/tools/pdfjs-client";
import { parsePageRanges } from "@/lib/tools/page-ranges";
import { stripExtension } from "@/lib/tools/file-utils";

export async function getPdfPageCount(file: File): Promise<number> {
  const bytes = await file.arrayBuffer();
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  return doc.getPageCount();
}

export interface SplitResult {
  blob: Blob;
  filename: string;
  isZip: boolean;
}

export async function splitPdf(
  file: File,
  pageCount: number,
  options: { everyPage: boolean; ranges: string },
): Promise<SplitResult> {
  const bytes = await file.arrayBuffer();
  const srcDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const baseName = stripExtension(file.name);

  let groups: number[][];
  if (options.everyPage) {
    groups = Array.from({ length: pageCount }, (_, i) => [i]);
  } else {
    groups = [parsePageRanges(options.ranges, pageCount)];
  }

  const outputs: { name: string; bytes: Uint8Array }[] = [];
  for (let g = 0; g < groups.length; g++) {
    const outDoc = await PDFDocument.create();
    const copied = await outDoc.copyPages(srcDoc, groups[g]);
    copied.forEach((p) => outDoc.addPage(p));
    const outBytes = await outDoc.save();
    const label = options.everyPage ? `page-${groups[g][0] + 1}` : "extracted";
    outputs.push({ name: `${baseName}-${label}.pdf`, bytes: outBytes });
  }

  if (outputs.length === 1) {
    return { blob: bytesToBlob(outputs[0].bytes, "application/pdf"), filename: outputs[0].name, isZip: false };
  }

  const zip = new JSZip();
  outputs.forEach((o) => zip.file(o.name, o.bytes));
  const zipBlob = await zip.generateAsync({ type: "blob" });
  return { blob: zipBlob, filename: `${baseName}-split.zip`, isZip: true };
}

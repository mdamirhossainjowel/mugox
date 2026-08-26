import { PDFDocument } from "pdf-lib";
import { bytesToBlob } from "@/lib/tools/pdfjs-client";

export async function mergePdfs(files: File[]): Promise<Blob> {
  const mergedPdf = await PDFDocument.create();

  for (const file of files) {
    let bytes: ArrayBuffer;
    try {
      bytes = await file.arrayBuffer();
    } catch {
      throw new Error(`Could not read "${file.name}".`);
    }

    let srcDoc;
    try {
      srcDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    } catch {
      throw new Error(`"${file.name}" is not a valid or is a password-protected PDF.`);
    }

    const copiedPages = await mergedPdf.copyPages(srcDoc, srcDoc.getPageIndices());
    copiedPages.forEach((page) => mergedPdf.addPage(page));
  }

  const mergedBytes = await mergedPdf.save();
  return bytesToBlob(mergedBytes, "application/pdf");
}

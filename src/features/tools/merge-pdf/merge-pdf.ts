import { PDFDocument } from "pdf-lib";
import { isEncryptedPdfError } from "@/lib/tools/pdf-errors";
import { bytesToBlob } from "@/lib/tools/pdfjs-client";

export type MergeErrorCode = "unreadable" | "invalid" | "encrypted";

/**
 * `code` lets the UI show the problem in the visitor's language; `fileName`
 * says which file caused it. `message` stays English for logs.
 */
export class MergeError extends Error {
  constructor(
    public readonly code: MergeErrorCode,
    public readonly fileName: string,
  ) {
    super(`${code}: ${fileName}`);
  }
}

export interface MergeResult {
  blob: Blob;
  pageCount: number;
}

/**
 * Merges PDFs in the given order by copying page objects, so text, fonts and
 * images are carried over as they are (nothing is rasterised).
 *
 * Password-protected files are rejected on purpose. pdf-lib cannot decrypt, and
 * loading them with `ignoreEncryption` appears to work but copies pages whose
 * content is still encrypted — the merged file then contains blank or garbled
 * pages with no warning. A clear error is better than a silently broken PDF.
 */
export async function mergePdfs(files: File[]): Promise<MergeResult> {
  const merged = await PDFDocument.create();

  for (const file of files) {
    let bytes: ArrayBuffer;
    try {
      bytes = await file.arrayBuffer();
    } catch {
      throw new MergeError("unreadable", file.name);
    }

    let source: PDFDocument;
    try {
      source = await PDFDocument.load(bytes);
    } catch (error) {
      throw new MergeError(isEncryptedPdfError(error) ? "encrypted" : "invalid", file.name);
    }

    const pages = await merged.copyPages(source, source.getPageIndices());
    pages.forEach((page) => merged.addPage(page));
  }

  const bytes = await merged.save();
  return { blob: bytesToBlob(bytes, "application/pdf"), pageCount: merged.getPageCount() };
}

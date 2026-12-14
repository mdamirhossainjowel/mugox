import { EncryptedPDFError, PDFDocument } from "pdf-lib";

/**
 * pdf-lib compiles its error classes to ES5, which breaks `instanceof` for
 * them (the thrown object is a plain Error), so `instanceof EncryptedPDFError`
 * never matches. Fall back to the message pdf-lib uses for this case.
 */
export function isEncryptedPdfError(error: unknown): boolean {
  if (error instanceof EncryptedPDFError) return true;
  return error instanceof Error && /\bencrypted\b/i.test(error.message);
}

export type PdfLoadErrorCode = "password" | "invalid";

export class PdfLoadError extends Error {
  constructor(public readonly code: PdfLoadErrorCode) {
    super(code);
  }
}

/**
 * Opens a PDF for page-level editing (split, extract, delete, rotate...).
 *
 * Password-protected files are rejected rather than opened with
 * `ignoreEncryption`: pdf-lib cannot decrypt, so that "works" but the pages it
 * writes out are blank or garbled, with no warning to the visitor.
 */
export async function loadEditablePdf(file: File): Promise<PDFDocument> {
  let bytes: ArrayBuffer;
  try {
    bytes = await file.arrayBuffer();
  } catch {
    throw new PdfLoadError("invalid");
  }
  try {
    return await PDFDocument.load(bytes);
  } catch (error) {
    throw new PdfLoadError(isEncryptedPdfError(error) ? "password" : "invalid");
  }
}

/** Text for a PdfLoadError; `t` is the "tools.common" translator. */
export function pdfLoadErrorMessage(
  error: PdfLoadError,
  t: (key: string, values?: Record<string, string | number>) => string,
): string {
  return t(error.code === "password" ? "pdfPassword" : "pdfUnreadable");
}

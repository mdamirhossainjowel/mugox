import { createWorker } from "tesseract.js";
import { Document, Packer, Paragraph, TextRun, PageBreak } from "docx";
import { loadPdfDocument, renderPageToBlob } from "@/lib/tools/pdfjs-client";

export async function runPdfOcr(file: File, onStatus: (status: string) => void): Promise<string[]> {
  let worker: Awaited<ReturnType<typeof createWorker>> | null = null;

  try {
    onStatus("loading");
    worker = await createWorker("eng", 1, {
      logger: (m) => {
        if (m.status === "recognizing text") {
          onStatus(`recognizing:${Math.round(m.progress * 100)}`);
        }
      },
    });

    const pdf = await loadPdfDocument(file);
    const results: string[] = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      onStatus(`rendering:${i}:${pdf.numPages}`);
      // PNG (lossless) at 2x scale — better OCR accuracy than JPEG artifacts.
      const blob = await renderPageToBlob(pdf, i, 2, "image/png", 1);
      const { data } = await worker.recognize(blob);
      results.push(data.text.trim());
    }

    return results;
  } finally {
    if (worker) await worker.terminate();
  }
}

export function pageTextsToPlainText(pageTexts: string[]): string {
  return pageTexts.map((text, i) => `--- Page ${i + 1} ---\n${text}`).join("\n\n");
}

export async function pageTextsToDocx(pageTexts: string[]): Promise<Blob> {
  const children: Paragraph[] = [];
  pageTexts.forEach((text, i) => {
    if (i > 0) children.push(new Paragraph({ children: [new PageBreak()] }));
    const lines = text.split("\n").filter((l) => l.trim() !== "");
    if (lines.length === 0) children.push(new Paragraph({ text: "" }));
    lines.forEach((line) => children.push(new Paragraph({ children: [new TextRun(line)] })));
  });
  const doc = new Document({ sections: [{ children }] });
  return Packer.toBlob(doc);
}

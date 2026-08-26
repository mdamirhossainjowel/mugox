import { PDFDocument } from "pdf-lib";
import { bytesToBlob } from "@/lib/tools/pdfjs-client";

export function isSupportedImage(f: File): boolean {
  const type = f.type.toLowerCase();
  const name = f.name.toLowerCase();
  return type === "image/jpeg" || type === "image/png" || name.endsWith(".jpg") || name.endsWith(".jpeg") || name.endsWith(".png");
}

export async function imagesToPdf(files: File[]): Promise<Blob> {
  const doc = await PDFDocument.create();

  for (const file of files) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const isPng = file.type === "image/png" || file.name.toLowerCase().endsWith(".png");
    const image = isPng ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
    const page = doc.addPage([image.width, image.height]);
    page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
  }

  const outBytes = await doc.save();
  return bytesToBlob(outBytes, "application/pdf");
}

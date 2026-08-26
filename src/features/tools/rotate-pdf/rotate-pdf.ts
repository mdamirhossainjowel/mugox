import { PDFDocument, degrees } from "pdf-lib";
import { bytesToBlob } from "@/lib/tools/pdfjs-client";

export type RotationAngle = 90 | 180 | 270;

export async function rotatePdf(file: File, angle: RotationAngle): Promise<Blob> {
  const bytes = await file.arrayBuffer();
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });

  for (const page of doc.getPages()) {
    const current = page.getRotation().angle;
    page.setRotation(degrees((current + angle) % 360));
  }

  const outBytes = await doc.save();
  return bytesToBlob(outBytes, "application/pdf");
}

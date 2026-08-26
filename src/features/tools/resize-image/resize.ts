export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAX_IMAGE_BYTES = 25 * 1024 * 1024;

export class ImageError extends Error {}

export function validateImage(file: File): void {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type as (typeof ACCEPTED_IMAGE_TYPES)[number])) {
    throw new ImageError(`Unsupported file type: ${file.type || "unknown"}`);
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new ImageError(`File is too large (max ${MAX_IMAGE_BYTES / (1024 * 1024)}MB).`);
  }
}

export function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new ImageError("Failed to load image."));
    img.src = url;
  });
}

export type ImageFormat = "jpeg" | "png" | "webp";

export interface ResizeResult {
  blob: Blob;
  url: string;
  width: number;
  height: number;
}

export async function resizeImage(
  img: HTMLImageElement,
  width: number,
  height: number,
  format: ImageFormat,
  quality: number,
): Promise<ResizeResult> {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new ImageError("Canvas not supported in this browser.");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, `image/${format}`, quality));
  if (!blob) throw new ImageError("Failed to encode image.");
  return { blob, url: URL.createObjectURL(blob), width: canvas.width, height: canvas.height };
}

export const ACCEPTED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export type AcceptedMimeType = (typeof ACCEPTED_MIME_TYPES)[number];

export const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25MB — generous but bounded, avoids pathological memory use in the browser

export type OutputFormat = "jpeg" | "png" | "webp";

export interface CompressionOptions {
  format: OutputFormat;
  /** 0–1, ignored for png (lossless regardless of this value). */
  quality: number;
}

export interface CompressionResult {
  blob: Blob;
  url: string;
  originalBytes: number;
  compressedBytes: number;
  /** 0–100, how much smaller the output is than the input. Can be negative for tiny/already-optimized inputs — callers should clamp for display. */
  savedPercent: number;
  width: number;
  height: number;
}

export type ImageValidationCode = "unsupported" | "tooLarge" | "empty";

/** `code` lets the UI show the message in the visitor's language; `message` stays English for logs. */
export class ImageValidationError extends Error {
  constructor(
    message: string,
    public readonly code: ImageValidationCode,
  ) {
    super(message);
  }
}

/** Input validation — runs before any processing touches the file. */
export function validateImageFile(file: File): void {
  if (!ACCEPTED_MIME_TYPES.includes(file.type as AcceptedMimeType)) {
    throw new ImageValidationError(`Unsupported file type: ${file.type || "unknown"}`, "unsupported");
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new ImageValidationError(`File is too large (max ${MAX_FILE_SIZE_BYTES / (1024 * 1024)}MB).`, "tooLarge");
  }
  if (file.size === 0) {
    throw new ImageValidationError("File is empty.", "empty");
  }
}

const MIME_BY_FORMAT: Record<OutputFormat, string> = {
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

/**
 * Compresses an image entirely client-side via the Canvas API — the file
 * never leaves the browser. Re-encodes at the requested quality (ignored
 * for PNG, which is always lossless deflate — canvas has no PNG quality
 * knob). "Without quality loss" in the marketing sense means high-quality
 * lossy encoding for JPEG/WebP (default 0.82, tunable), not a
 * mathematical guarantee — this is stated plainly in the tool's FAQ copy
 * rather than overclaimed.
 */
export async function compressImage(file: File, options: CompressionOptions): Promise<CompressionResult> {
  validateImageFile(file);

  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context unavailable.");
    // JPEG has no alpha channel: without a backing fill, transparent PNG/WebP
    // pixels are encoded as solid black. Paint white first so a logo with a
    // transparent background comes out on white, as people expect.
    if (options.format === "jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(bitmap, 0, 0);

    const mimeType = MIME_BY_FORMAT[options.format];
    const quality = options.format === "png" ? undefined : options.quality;

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mimeType, quality));
    if (!blob) throw new Error("Compression failed — the browser could not encode this image.");

    const savedPercent = file.size > 0 ? ((file.size - blob.size) / file.size) * 100 : 0;

    return {
      blob,
      url: URL.createObjectURL(blob),
      originalBytes: file.size,
      compressedBytes: blob.size,
      savedPercent,
      width: bitmap.width,
      height: bitmap.height,
    };
  } finally {
    bitmap.close();
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

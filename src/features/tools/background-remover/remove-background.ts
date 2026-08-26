export class BackgroundRemovalError extends Error {}

export interface RemovalProgress {
  label: "downloading" | "processing";
  percent: number;
}

export async function removeImageBackground(file: File, onProgress: (p: RemovalProgress) => void): Promise<Blob> {
  try {
    const { removeBackground } = await import("@imgly/background-removal");
    return await removeBackground(file, {
      progress: (key: string, current: number, total: number) => {
        onProgress({
          label: key.toLowerCase().includes("fetch") ? "downloading" : "processing",
          percent: total > 0 ? Math.round((current / total) * 100) : 0,
        });
      },
    });
  } catch {
    throw new BackgroundRemovalError("Couldn't process this image. Try a smaller file or a different photo.");
  }
}

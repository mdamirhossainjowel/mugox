export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  // Attached to the DOM for the click so every browser honours the download
  // (older Firefox ignores clicks on detached links).
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Revoking immediately can cancel the download in Safari and for large
  // files; the browser has the data once the click is handled, so wait.
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export function stripExtension(filename: string): string {
  return filename.replace(/\.[^.]+$/, "");
}

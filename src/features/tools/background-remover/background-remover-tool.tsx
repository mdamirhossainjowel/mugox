"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Download, Eye, EyeOff, RotateCcw, Wand2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileDropzone } from "@/components/tools/file-dropzone";
import { UsageLimitBanner } from "@/components/tools/usage-limit-banner";
import { formatBytes, downloadBlob, stripExtension } from "@/lib/tools/file-utils";
import { loadImage } from "@/features/tools/resize-image/resize";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { removeImageBackground, BackgroundRemovalError, type RemovalProgress } from "./remove-background";

const TOOL_SLUG = "background-remover";
const CHECKERBOARD_STYLE: React.CSSProperties = {
  backgroundImage: "repeating-conic-gradient(var(--color-surface-raised) 0% 25%, var(--color-surface) 0% 50%)",
  backgroundSize: "16px 16px",
};

interface OriginalImage {
  file: File;
  url: string;
  w: number;
  h: number;
}

export default function BackgroundRemoverTool() {
  const t = useTranslations("tools.background_remover");
  const tCommon = useTranslations("tools.common");
  const { limitState, trackStarted, trackCompleted, trackFailed, trackDownload } = useToolTracking(TOOL_SLUG);

  const [original, setOriginal] = React.useState<OriginalImage | null>(null);
  const [resultUrl, setResultUrl] = React.useState<string | null>(null);
  const [resultSize, setResultSize] = React.useState<number | null>(null);
  const [processing, setProcessing] = React.useState(false);
  const [progress, setProgress] = React.useState<RemovalProgress | null>(null);
  const [showOriginal, setShowOriginal] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const objectUrlsRef = React.useRef<string[]>([]);

  React.useEffect(() => {
    return () => {
      objectUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  async function handleFiles(files: File[]) {
    const file = files[0];
    const url = URL.createObjectURL(file);
    objectUrlsRef.current.push(url);
    const img = await loadImage(url);
    setOriginal({ file, url, w: img.naturalWidth, h: img.naturalHeight });
    setResultUrl(null);
    setResultSize(null);
    setError(null);
    setShowOriginal(false);
  }

  async function handleRemove() {
    if (!original) return;
    const allowed = await trackStarted();
    if (!allowed) return;
    setProcessing(true);
    setProgress({ label: "downloading", percent: 0 });
    setError(null);
    try {
      const blob = await removeImageBackground(original.file, setProgress);
      const url = URL.createObjectURL(blob);
      objectUrlsRef.current.push(url);
      setResultUrl(url);
      setResultSize(blob.size);
      trackCompleted();
    } catch (e) {
      setError(e instanceof BackgroundRemovalError ? e.message : t("processingFailed"));
      trackFailed("remove");
    } finally {
      setProcessing(false);
    }
  }

  async function handleDownload() {
    if (!resultUrl || !original) return;
    const blob = await fetch(resultUrl).then((r) => r.blob());
    downloadBlob(blob, `${stripExtension(original.file.name)}-no-bg.png`);
    trackDownload();
  }

  function reset() {
    objectUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    objectUrlsRef.current = [];
    setOriginal(null);
    setResultUrl(null);
    setResultSize(null);
    setError(null);
    setProgress(null);
  }

  return (
    <div className="space-y-4">
      {limitState && limitState.remaining <= 2 && <UsageLimitBanner remaining={limitState.remaining} limit={limitState.limit} />}

      {!original ? (
        <FileDropzone
          accept="image/jpeg,image/png,image/webp"
          title={t("dropzoneTitle")}
          hint={t("dropzoneHint")}
          onFiles={handleFiles}
        />
      ) : (
        <Card className="space-y-4 overflow-hidden p-0">
          <div
            className="relative flex min-h-[220px] max-h-[420px] items-center justify-center p-4"
            style={resultUrl && !showOriginal ? CHECKERBOARD_STYLE : undefined}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL */}
            <img
              src={showOriginal || !resultUrl ? original.url : resultUrl}
              alt={showOriginal || !resultUrl ? t("original") : t("result")}
              className="max-h-[380px] max-w-full rounded-lg object-contain"
            />
            {resultUrl && (
              <button
                onClick={() => setShowOriginal((s) => !s)}
                className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface/90 px-2.5 py-1.5 text-xs font-medium text-ink-muted backdrop-blur transition-colors hover:bg-surface-raised"
              >
                {showOriginal ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                {showOriginal ? t("showResult") : t("showOriginal")}
              </button>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-2.5">
            <p className="truncate text-xs text-ink-muted">
              {original.file.name} · {original.w} × {original.h}px · {formatBytes(original.file.size)}
            </p>
            {resultSize !== null && <p className="shrink-0 text-xs font-semibold text-success">{t("output")}: {formatBytes(resultSize)}</p>}
          </div>

          <div className="space-y-3 px-4 pb-4">
            {error && <p className="text-xs text-danger">{error}</p>}

            {processing && progress && (
              <p className="text-xs text-ink-muted">
                {progress.label === "downloading" ? t("downloadingModel") : t("processingImage")} {progress.percent > 0 && `${progress.percent}%`}
              </p>
            )}

            {!resultUrl ? (
              <Button onClick={handleRemove} disabled={processing} className="w-full">
                <Wand2 className="size-3.5" />
                {processing ? t("removing") : t("removeButton")}
              </Button>
            ) : (
              <Button onClick={handleDownload} variant="outline" className="w-full">
                <Download className="size-3.5" />
                {tCommon("download")}
              </Button>
            )}

            <Button variant="ghost" size="sm" onClick={reset}>
              <RotateCcw className="size-3.5" />
              {tCommon("clear")}
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}

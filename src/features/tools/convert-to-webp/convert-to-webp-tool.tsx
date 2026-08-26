"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Download, RotateCcw, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { FileDropzone } from "@/components/tools/file-dropzone";
import { UsageLimitBanner } from "@/components/tools/usage-limit-banner";
import { formatBytes, downloadBlob, stripExtension } from "@/lib/tools/file-utils";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { validateImage, loadImage, resizeImage, ImageError, type ResizeResult } from "@/features/tools/resize-image/resize";

const TOOL_SLUG = "convert-to-webp";

interface OriginalImage {
  file: File;
  url: string;
  w: number;
  h: number;
}

export default function ConvertToWebpTool() {
  const t = useTranslations("tools.convert_to_webp");
  const tCommon = useTranslations("tools.common");
  const { limitState, trackStarted, trackCompleted, trackFailed, trackDownload } = useToolTracking(TOOL_SLUG);

  const [original, setOriginal] = React.useState<OriginalImage | null>(null);
  const [quality, setQuality] = React.useState(85);
  const [processing, setProcessing] = React.useState(false);
  const [result, setResult] = React.useState<ResizeResult | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    return () => {
      if (original) URL.revokeObjectURL(original.url);
      if (result) URL.revokeObjectURL(result.url);
    };
  }, [original, result]);

  async function handleFiles(files: File[]) {
    const file = files[0];
    setError(null);
    setResult(null);
    try {
      validateImage(file);
    } catch (e) {
      setError(e instanceof ImageError ? e.message : t("invalidFile"));
      return;
    }
    const url = URL.createObjectURL(file);
    const img = await loadImage(url);
    setOriginal({ file, url, w: img.naturalWidth, h: img.naturalHeight });
  }

  async function convert() {
    if (!original) return;
    const allowed = await trackStarted();
    if (!allowed) return;
    setProcessing(true);
    setError(null);
    try {
      const img = await loadImage(original.url);
      const converted = await resizeImage(img, original.w, original.h, "webp", quality / 100);
      setResult(converted);
      trackCompleted({ savedPercent: Math.round(100 - (converted.blob.size / original.file.size) * 100) });
    } catch (e) {
      setError(e instanceof ImageError ? e.message : t("conversionFailed"));
      trackFailed("convert");
    } finally {
      setProcessing(false);
    }
  }

  function handleDownload() {
    if (!result || !original) return;
    downloadBlob(result.blob, `${stripExtension(original.file.name)}.webp`);
    trackDownload();
  }

  function reset() {
    if (original) URL.revokeObjectURL(original.url);
    if (result) URL.revokeObjectURL(result.url);
    setOriginal(null);
    setResult(null);
    setError(null);
  }

  return (
    <div className="space-y-4">
      {limitState && limitState.remaining <= 2 && <UsageLimitBanner remaining={limitState.remaining} limit={limitState.limit} />}

      {!original ? (
        <FileDropzone accept="image/jpeg,image/png" title={t("dropzoneTitle")} hint={t("dropzoneHint")} onFiles={handleFiles} />
      ) : (
        <Card className="space-y-5 p-6">
          <div className="flex items-center justify-between">
            <p className="truncate text-sm font-medium text-ink">{original.file.name}</p>
            <button onClick={reset} aria-label={tCommon("removeFile")} className="text-ink-faint hover:text-ink">
              <X className="size-4" />
            </button>
          </div>

          {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL */}
          <img src={original.url} alt="" className="max-h-64 w-full rounded-lg object-contain" />

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <Label className="text-xs font-medium text-ink-muted">{t("qualityLabel")}</Label>
              <span className="text-xs text-ink-muted">{quality}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="w-full accent-accent"
            />
          </div>

          {error && <p className="text-xs text-danger">{error}</p>}

          <Button onClick={convert} disabled={processing} className="w-full">
            {processing ? t("converting") : t("convertButton")}
          </Button>

          {result && (
            <div className="space-y-3 rounded-xl border border-border p-4">
              <p className="text-xs text-ink-muted">
                {t("resultInfo", { originalSize: formatBytes(original.file.size), newSize: formatBytes(result.blob.size) })}
              </p>
              <Button onClick={handleDownload} variant="outline" className="w-full">
                <Download className="size-3.5" />
                {tCommon("download")}
              </Button>
            </div>
          )}

          <Button variant="ghost" size="sm" onClick={reset}>
            <RotateCcw className="size-3.5" />
            {tCommon("clear")}
          </Button>
        </Card>
      )}
    </div>
  );
}

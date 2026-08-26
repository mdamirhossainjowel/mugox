"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Download, RotateCcw, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileDropzone } from "@/components/tools/file-dropzone";
import { UsageLimitBanner } from "@/components/tools/usage-limit-banner";
import { downloadBlob, stripExtension } from "@/lib/tools/file-utils";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { loadImage, resizeImage, ImageError, type ResizeResult } from "@/features/tools/resize-image/resize";

const TOOL_SLUG = "jpg-to-png";

export default function JpgToPngTool() {
  const t = useTranslations("tools.jpg_to_png");
  const tCommon = useTranslations("tools.common");
  const { limitState, trackStarted, trackCompleted, trackFailed, trackDownload } = useToolTracking(TOOL_SLUG);

  const [file, setFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [processing, setProcessing] = React.useState(false);
  const [result, setResult] = React.useState<ResizeResult | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      if (result) URL.revokeObjectURL(result.url);
    };
  }, [previewUrl, result]);

  function handleFiles(files: File[]) {
    const f = files[0];
    const isJpg = f.type === "image/jpeg" || f.type === "image/jpg" || /\.(jpe?g)$/i.test(f.name);
    if (!isJpg) {
      setError(t("invalidFile"));
      return;
    }
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
    setResult(null);
    setError(null);
  }

  async function convert() {
    if (!file || !previewUrl) return;
    const allowed = await trackStarted();
    if (!allowed) return;
    setProcessing(true);
    setError(null);
    try {
      const img = await loadImage(previewUrl);
      const converted = await resizeImage(img, img.naturalWidth, img.naturalHeight, "png", 1);
      setResult(converted);
      trackCompleted();
    } catch (e) {
      setError(e instanceof ImageError ? e.message : t("conversionFailed"));
      trackFailed("convert");
    } finally {
      setProcessing(false);
    }
  }

  function handleDownload() {
    if (!result || !file) return;
    downloadBlob(result.blob, `${stripExtension(file.name)}.png`);
    trackDownload();
  }

  function reset() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (result) URL.revokeObjectURL(result.url);
    setFile(null);
    setPreviewUrl(null);
    setResult(null);
    setError(null);
  }

  return (
    <div className="space-y-4">
      {limitState && limitState.remaining <= 2 && <UsageLimitBanner remaining={limitState.remaining} limit={limitState.limit} />}

      {!file ? (
        <FileDropzone accept="image/jpeg" title={t("dropzoneTitle")} hint={t("dropzoneHint")} onFiles={handleFiles} />
      ) : (
        <Card className="space-y-5 p-6">
          <div className="flex items-center justify-between">
            <p className="truncate text-sm font-medium text-ink">{file.name}</p>
            <button onClick={reset} aria-label={tCommon("removeFile")} className="text-ink-faint hover:text-ink">
              <X className="size-4" />
            </button>
          </div>

          {previewUrl && (
            // eslint-disable-next-line @next/next/no-img-element -- local blob URL
            <img src={previewUrl} alt="" className="max-h-64 w-full rounded-lg object-contain" />
          )}

          {error && <p className="text-xs text-danger">{error}</p>}

          <Button onClick={convert} disabled={processing} className="w-full">
            {processing ? t("converting") : t("convertButton")}
          </Button>

          {result && (
            <Button onClick={handleDownload} variant="outline" className="w-full">
              <Download className="size-3.5" />
              {tCommon("download")}
            </Button>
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

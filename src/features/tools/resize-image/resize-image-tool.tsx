"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Download, Link2, Link2Off, RotateCcw, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FileDropzone } from "@/components/tools/file-dropzone";
import { UsageLimitBanner } from "@/components/tools/usage-limit-banner";
import { formatBytes, downloadBlob, stripExtension } from "@/lib/tools/file-utils";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { validateImage, loadImage, resizeImage, ImageError, type ImageFormat, type ResizeResult } from "./resize";

const TOOL_SLUG = "resize-image";
const FORMATS: ImageFormat[] = ["jpeg", "png", "webp"];

interface OriginalImage {
  file: File;
  url: string;
  w: number;
  h: number;
}

export default function ResizeImageTool() {
  const t = useTranslations("tools.resize_image");
  const tCommon = useTranslations("tools.common");
  const { limitState, trackStarted, trackCompleted, trackFailed, trackDownload } = useToolTracking(TOOL_SLUG);

  const [original, setOriginal] = React.useState<OriginalImage | null>(null);
  const [width, setWidth] = React.useState("");
  const [height, setHeight] = React.useState("");
  const [locked, setLocked] = React.useState(true);
  const [format, setFormat] = React.useState<ImageFormat>("jpeg");
  const [quality, setQuality] = React.useState(90);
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
    setWidth(String(img.naturalWidth));
    setHeight(String(img.naturalHeight));
  }

  function handleWidthChange(v: string) {
    setWidth(v);
    if (locked && original && +v > 0) setHeight(String(Math.round((+v / original.w) * original.h)));
  }
  function handleHeightChange(v: string) {
    setHeight(v);
    if (locked && original && +v > 0) setWidth(String(Math.round((+v / original.h) * original.w)));
  }

  async function handleResize() {
    if (!original) return;
    const allowed = await trackStarted({ format });
    if (!allowed) return;
    setProcessing(true);
    setError(null);
    try {
      const img = await loadImage(original.url);
      const w = Math.max(1, +width || original.w);
      const h = Math.max(1, +height || original.h);
      const resized = await resizeImage(img, w, h, format, quality / 100);
      setResult(resized);
      trackCompleted({ format, width: w, height: h });
    } catch (e) {
      setError(e instanceof ImageError ? e.message : t("resizeFailed"));
      trackFailed("resize");
    } finally {
      setProcessing(false);
    }
  }

  function handleDownload() {
    if (!result || !original) return;
    const ext = format === "jpeg" ? "jpg" : format;
    downloadBlob(result.blob, `${stripExtension(original.file.name)}-resized.${ext}`);
    trackDownload({ format });
  }

  function reset() {
    if (original) URL.revokeObjectURL(original.url);
    if (result) URL.revokeObjectURL(result.url);
    setOriginal(null);
    setResult(null);
    setError(null);
    setWidth("");
    setHeight("");
  }

  return (
    <div className="space-y-4">
      {limitState && limitState.remaining <= 2 && <UsageLimitBanner remaining={limitState.remaining} limit={limitState.limit} />}

      {!original ? (
        <FileDropzone accept="image/jpeg,image/png,image/webp" title={t("dropzoneTitle")} hint={t("dropzoneHint")} onFiles={handleFiles} />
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

          <div className="flex items-end gap-2">
            <div className="flex-1">
              <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("width")}</Label>
              <Input type="number" value={width} onChange={(e) => handleWidthChange(e.target.value)} />
            </div>
            <Button variant="outline" size="icon" onClick={() => setLocked((l) => !l)} aria-label={t("lockAspectRatio")}>
              {locked ? <Link2 className="size-3.5" /> : <Link2Off className="size-3.5" />}
            </Button>
            <div className="flex-1">
              <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("height")}</Label>
              <Input type="number" value={height} onChange={(e) => handleHeightChange(e.target.value)} />
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-ink">{t("formatLabel")}</p>
            <div className="flex gap-2">
              {FORMATS.map((f) => (
                <button
                  key={f}
                  onClick={() => setFormat(f)}
                  className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                    format === f ? "border-accent bg-accent/10 text-accent" : "border-border text-ink-muted hover:border-border-strong"
                  }`}
                >
                  {f.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {format !== "png" && (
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
          )}

          {error && <p className="text-xs text-danger">{error}</p>}

          <Button onClick={handleResize} disabled={processing || !width || !height} className="w-full">
            {processing ? t("resizing") : t("resizeButton")}
          </Button>

          {result && (
            <div className="space-y-3 rounded-xl border border-border p-4">
              <p className="text-xs text-ink-muted">
                {t("resultInfo", { width: result.width, height: result.height, size: formatBytes(result.blob.size) })}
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

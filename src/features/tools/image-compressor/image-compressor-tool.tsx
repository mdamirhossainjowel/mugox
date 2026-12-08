"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { UploadCloud, Download, Share2, Loader2, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UsageLimitBanner } from "@/components/tools/usage-limit-banner";
import { trackEvent } from "@/components/analytics/analytics";
import { trackToolEvent, recordToolHistory } from "@/features/tools/actions";
import {
  compressImage,
  formatBytes,
  validateImageFile,
  ImageValidationError,
  ACCEPTED_MIME_TYPES,
  type OutputFormat,
  type CompressionResult,
} from "./compress";

const TOOL_SLUG = "image-compressor";
const FORMATS: OutputFormat[] = ["webp", "jpeg", "png"];

export default function ImageCompressorTool() {
  const t = useTranslations("tools.image_compressor");
  const tCommon = useTranslations("tools.common");

  const [file, setFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [format, setFormat] = React.useState<OutputFormat>("webp");
  const [quality, setQuality] = React.useState(0.82);
  const [result, setResult] = React.useState<CompressionResult | null>(null);
  const [status, setStatus] = React.useState<"idle" | "compressing" | "error">("idle");
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [limitState, setLimitState] = React.useState<{ remaining: number; limit: number } | null>(null);
  const [dragActive, setDragActive] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Object URLs (createObjectURL) hold the underlying blob in memory until
  // explicitly revoked — without this, selecting/compressing several
  // images in one session leaks memory for the lifetime of the tab.
  // Revokes the previous URL whenever it's replaced, and on unmount.
  React.useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  React.useEffect(() => {
    return () => {
      if (result) URL.revokeObjectURL(result.url);
    };
  }, [result]);

  function handleFile(selected: File | undefined | null) {
    if (!selected) return;
    setErrorMessage(null);
    setResult(null);
    try {
      validateImageFile(selected);
    } catch (error) {
      const message =
        error instanceof ImageValidationError ? t(`error_${error.code}`) : t("error_unsupported");
      setErrorMessage(message);
      trackEvent("tool_failed", { tool: TOOL_SLUG, reason: "validation" });
      return;
    }
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  }

  async function handleCompress() {
    if (!file) return;
    setStatus("compressing");
    setErrorMessage(null);
    trackEvent("tool_started", { tool: TOOL_SLUG, format });

    // trackToolEvent already fails open server-side (a down/unconfigured
    // database returns { allowed: true } rather than throwing), but the
    // call itself is a network round-trip and can still reject client-side
    // (dev-server hiccup, connection drop, etc.) — never let a tracking
    // call be the reason compression doesn't run.
    let allowed = true;
    try {
      const result = await trackToolEvent(TOOL_SLUG, "started");
      allowed = result.allowed;
      if (result.usage) setLimitState({ remaining: result.usage.remaining, limit: result.usage.limit });
    } catch {
      allowed = true;
    }
    if (!allowed) {
      setStatus("idle");
      return;
    }

    try {
      const compressed = await compressImage(file, { format, quality });
      setResult(compressed);
      setStatus("idle");
      trackEvent("tool_completed", {
        tool: TOOL_SLUG,
        format,
        savedPercent: Math.round(compressed.savedPercent),
      });
      void trackToolEvent(TOOL_SLUG, "completed", { format, savedPercent: Math.round(compressed.savedPercent) }).catch(() => {});
      void recordToolHistory({
        slug: TOOL_SLUG,
        input: { originalBytes: file.size, type: file.type },
        output: { compressedBytes: compressed.blob.size, format, savedPercent: compressed.savedPercent },
      }).catch(() => {});
    } catch {
      setStatus("error");
      setErrorMessage(tCommon("compressionFailed"));
      trackEvent("tool_failed", { tool: TOOL_SLUG, reason: "compression" });
      void trackToolEvent(TOOL_SLUG, "failed").catch(() => {});
    }
  }

  function handleDownload() {
    if (!result || !file) return;
    const link = document.createElement("a");
    link.href = result.url;
    const baseName = file.name.replace(/\.[^.]+$/, "");
    link.download = `${baseName}-compressed.${format === "jpeg" ? "jpg" : format}`;
    link.click();
    trackEvent("download_clicked", { tool: TOOL_SLUG, format });
    void trackToolEvent(TOOL_SLUG, "download_clicked").catch(() => {});
  }

  async function handleShare() {
    if (!result || !file || typeof navigator.share !== "function") return;
    try {
      const shareFile = new File([result.blob], `compressed.${format}`, { type: result.blob.type });
      await navigator.share({ files: [shareFile], title: t("title") });
      trackEvent("share_clicked", { tool: TOOL_SLUG });
      void trackToolEvent(TOOL_SLUG, "share_clicked").catch(() => {});
    } catch {
      /* user cancelled the share sheet — not an error */
    }
  }

  function reset() {
    setFile(null);
    setPreviewUrl(null);
    setResult(null);
    setErrorMessage(null);
    setStatus("idle");
  }

  return (
    <div className="space-y-6">
      {limitState && limitState.remaining <= 2 && (
        <UsageLimitBanner remaining={limitState.remaining} limit={limitState.limit} />
      )}

      {!file ? (
        <Card
          className="flex cursor-pointer flex-col items-center justify-center border-dashed px-6 py-16 text-center transition-colors"
          style={dragActive ? { borderColor: "var(--color-accent)" } : undefined}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
        >
          <UploadCloud className="size-8 text-ink-faint" />
          <p className="mt-4 font-medium text-ink">{t("dropzoneTitle")}</p>
          <p className="mt-1 text-sm text-ink-muted">{t("dropzoneHint")}</p>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED_MIME_TYPES.join(",")}
            className="hidden"
            // Critical: input.click() (triggered by the Card's onClick below)
            // dispatches a real click event that BUBBLES back up through the
            // DOM to the Card, re-firing its onClick and calling
            // inputRef.current?.click() a second time — a classic hidden-
            // file-input bug. In real browsers this causes the file picker
            // to flicker or fail to open reliably (confirmed via a jsdom
            // event-simulation test: a single user click fired the Card's
            // handler twice). stopPropagation() here breaks that loop.
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
        </Card>
      ) : (
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <p className="truncate text-sm font-medium text-ink">{file.name}</p>
            <button onClick={reset} aria-label={tCommon("removeFile")} className="text-ink-faint hover:text-ink">
              <X className="size-4" />
            </button>
          </div>

          {previewUrl && (
            // eslint-disable-next-line @next/next/no-img-element -- user-provided local blob URL, not an optimizable remote asset
            <img src={previewUrl} alt="" className="mt-4 max-h-64 w-full rounded-lg object-contain" />
          )}

          <div className="mt-6 space-y-4">
            <div>
              <p className="mb-2 text-sm font-medium text-ink">{t("formatLabel")}</p>
              <div className="flex gap-2">
                {FORMATS.map((f) => (
                  <button
                    key={f}
                    onClick={() => setFormat(f)}
                    className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                      format === f
                        ? "border-accent bg-accent/10 text-accent"
                        : "border-border text-ink-muted hover:border-border-strong"
                    }`}
                  >
                    {f.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {format !== "png" && (
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-medium text-ink">{t("qualityLabel")}</span>
                  <span className="text-ink-muted">{Math.round(quality * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.4}
                  max={0.95}
                  step={0.01}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full accent-[var(--color-accent)]"
                />
              </div>
            )}
          </div>

          {errorMessage && <p className="mt-4 text-sm text-danger">{errorMessage}</p>}

          <Button className="mt-6 w-full" onClick={handleCompress} disabled={status === "compressing"}>
            {status === "compressing" && <Loader2 className="size-4 animate-spin" />}
            {t("compressButton")}
          </Button>
        </Card>
      )}

      {result && (
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-ink">{t("resultTitle")}</h3>
            {result.compressedBytes < result.originalBytes ? (
              <Badge variant="success">
                {t("savedPercent", { percent: Math.max(0, Math.round(result.savedPercent)) })}
              </Badge>
            ) : (
              <Badge variant="outline">{t("notSmallerBadge")}</Badge>
            )}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-ink-faint">{t("originalSize")}</p>
              <p className="font-medium text-ink">{formatBytes(result.originalBytes)}</p>
            </div>
            <div>
              <p className="text-ink-faint">{t("compressedSize")}</p>
              <p className="font-medium text-ink">{formatBytes(result.compressedBytes)}</p>
            </div>
          </div>
          {result.compressedBytes >= result.originalBytes && (
            <p className="mt-4 text-sm text-ink-muted">{t("notSmallerHint")}</p>
          )}
          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <Button onClick={handleDownload} className="flex-1">
              <Download className="size-4" />
              {tCommon("download")}
            </Button>
            {typeof navigator !== "undefined" && typeof navigator.share === "function" && (
              <Button variant="outline" onClick={handleShare}>
                <Share2 className="size-4" />
                {tCommon("share")}
              </Button>
            )}
            <Button variant="ghost" onClick={reset}>
              <RotateCcw className="size-4" />
              {tCommon("startOver")}
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}

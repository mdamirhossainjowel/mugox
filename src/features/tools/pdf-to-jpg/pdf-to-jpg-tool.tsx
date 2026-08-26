"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { SinglePdfToolShell } from "@/components/tools/single-pdf-tool-shell";
import { downloadBlob } from "@/lib/tools/file-utils";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { pdfToImages, type ImageOutputFormat } from "./pdf-to-jpg";

const TOOL_SLUG = "pdf-to-jpg";
const FORMATS: ImageOutputFormat[] = ["jpeg", "png"];
const SCALES = [1, 2, 3] as const;

export default function PdfToJpgTool() {
  const t = useTranslations("tools.pdf_to_jpg");
  const { limitState, trackStarted, trackCompleted, trackFailed, trackDownload } = useToolTracking(TOOL_SLUG);

  const [file, setFile] = React.useState<File | null>(null);
  const [format, setFormat] = React.useState<ImageOutputFormat>("jpeg");
  const [scale, setScale] = React.useState<1 | 2 | 3>(2);
  const [processing, setProcessing] = React.useState(false);
  const [progress, setProgress] = React.useState<{ page: number; total: number } | null>(null);
  const [done, setDone] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  function handleFile(f: File) {
    setFile(f);
    setDone(null);
    setError(null);
  }

  async function handleConvert() {
    if (!file) return;
    const allowed = await trackStarted({ format });
    if (!allowed) return;
    setProcessing(true);
    setError(null);
    setDone(null);
    try {
      const result = await pdfToImages(file, format, scale, (page, total) => setProgress({ page, total }));
      downloadBlob(result.blob, result.filename);
      setDone(result.isZip ? t("doneZip", { count: result.pageCount }) : t("doneSingle"));
      trackCompleted({ format, pages: result.pageCount });
      trackDownload();
    } catch {
      setError(t("convertFailed"));
      trackFailed("convert");
    } finally {
      setProcessing(false);
      setProgress(null);
    }
  }

  function reset() {
    setFile(null);
    setDone(null);
    setError(null);
  }

  return (
    <SinglePdfToolShell
      file={file}
      onFile={handleFile}
      onReset={reset}
      processing={processing}
      progressLabel={progress ? t("renderingPage", { page: progress.page, total: progress.total }) : null}
      doneMessage={done}
      error={error}
      onSubmit={handleConvert}
      submitLabel={t("convertButton")}
      dropzoneTitle={t("dropzoneTitle")}
      dropzoneHint={t("dropzoneHint")}
      newFileLabel={t("newFile")}
      limitState={limitState}
    >
      <div className="space-y-4 rounded-xl border border-border bg-surface p-4">
        <div>
          <p className="mb-2 text-xs font-semibold text-ink-muted">{t("formatLabel")}</p>
          <div className="flex gap-2">
            {FORMATS.map((f) => (
              <button
                key={f}
                onClick={() => setFormat(f)}
                className={`flex-1 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                  format === f ? "border-accent bg-accent/10 text-accent" : "border-border text-ink-muted hover:border-border-strong"
                }`}
              >
                {f.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold text-ink-muted">{t("qualityLabel")}</p>
          <div className="flex gap-2">
            {SCALES.map((s) => (
              <button
                key={s}
                onClick={() => setScale(s)}
                className={`flex-1 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                  scale === s ? "border-accent bg-accent/10 text-accent" : "border-border text-ink-muted hover:border-border-strong"
                }`}
              >
                {t(`scales.${s}`)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </SinglePdfToolShell>
  );
}

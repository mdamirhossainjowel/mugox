"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Info } from "lucide-react";
import { SinglePdfToolShell } from "@/components/tools/single-pdf-tool-shell";
import { formatBytes, downloadBlob, stripExtension } from "@/lib/tools/file-utils";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { compressPdf, type CompressionLevel } from "./compress-pdf";

const TOOL_SLUG = "compress-pdf";
const LEVELS: CompressionLevel[] = ["low", "medium", "high"];

export default function CompressPdfTool() {
  const t = useTranslations("tools.compress_pdf");
  const { limitState, trackStarted, trackCompleted, trackFailed, trackDownload } = useToolTracking(TOOL_SLUG);

  const [file, setFile] = React.useState<File | null>(null);
  const [level, setLevel] = React.useState<CompressionLevel>("medium");
  const [processing, setProcessing] = React.useState(false);
  const [progress, setProgress] = React.useState<{ page: number; total: number } | null>(null);
  const [resultSize, setResultSize] = React.useState<number | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  function handleFile(f: File) {
    setFile(f);
    setResultSize(null);
    setError(null);
  }

  async function handleCompress() {
    if (!file) return;
    const allowed = await trackStarted({ level });
    if (!allowed) return;
    setProcessing(true);
    setError(null);
    setResultSize(null);
    try {
      const blob = await compressPdf(file, level, (page, total) => setProgress({ page, total }));
      downloadBlob(blob, `${stripExtension(file.name)}-compressed.pdf`);
      setResultSize(blob.size);
      trackCompleted({ level });
      trackDownload();
    } catch {
      setError(t("compressionFailed"));
      trackFailed("compress");
    } finally {
      setProcessing(false);
      setProgress(null);
    }
  }

  function reset() {
    setFile(null);
    setResultSize(null);
    setError(null);
  }

  const doneMessage =
    resultSize !== null && file
      ? resultSize < file.size
        ? t("doneSmaller", { size: formatBytes(resultSize), percent: Math.round((1 - resultSize / file.size) * 100) })
        : t("doneNotSmaller", { size: formatBytes(resultSize) })
      : null;

  return (
    <SinglePdfToolShell
      file={file}
      onFile={handleFile}
      onReset={reset}
      processing={processing}
      progressLabel={progress ? t("renderingPage", { page: progress.page, total: progress.total }) : null}
      doneMessage={doneMessage}
      error={error}
      onSubmit={handleCompress}
      submitLabel={t("compressButton")}
      dropzoneTitle={t("dropzoneTitle")}
      dropzoneHint={t("dropzoneHint")}
      newFileLabel={t("newFile")}
      limitState={limitState}
    >
      <div className="rounded-xl border border-border bg-surface p-4">
        <p className="mb-2 text-xs font-semibold text-ink-muted">{t("levelLabel")}</p>
        <div className="flex flex-col gap-2 sm:flex-row">
          {LEVELS.map((l) => (
            <button
              key={l}
              onClick={() => setLevel(l)}
              className={`flex-1 rounded-lg border px-3 py-2 text-left text-sm font-medium transition-colors ${
                level === l ? "border-accent bg-accent/10 text-accent" : "border-border text-ink-muted hover:border-border-strong"
              }`}
            >
              {t(`levels.${l}`)}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-lg bg-accent/10 px-3 py-2.5 text-xs text-accent">
        <Info className="mt-0.5 size-3.5 shrink-0" />
        <span>{t("disclosure")}</span>
      </div>
    </SinglePdfToolShell>
  );
}

"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Info } from "lucide-react";
import { SinglePdfToolShell } from "@/components/tools/single-pdf-tool-shell";
import { formatBytes, downloadBlob, stripExtension } from "@/lib/tools/file-utils";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { CompressError, compressPdf, type CompressCancelToken, type CompressionLevel } from "./compress-pdf";

const TOOL_SLUG = "compress-pdf";
const LEVELS: CompressionLevel[] = ["low", "medium", "high"];

export default function CompressPdfTool() {
  const t = useTranslations("tools.compress_pdf");
  const { limitState, trackStarted, trackCompleted, trackFailed, trackDownload } = useToolTracking(TOOL_SLUG);

  const [file, setFile] = React.useState<File | null>(null);
  const [level, setLevel] = React.useState<CompressionLevel>("medium");
  const [processing, setProcessing] = React.useState(false);
  const [progress, setProgress] = React.useState<{ page: number; total: number } | null>(null);
  const [result, setResult] = React.useState<{ size: number; downloaded: boolean } | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const cancelToken = React.useRef<CompressCancelToken>({ cancelled: false });

  function handleFile(f: File) {
    setFile(f);
    setResult(null);
    setError(null);
  }

  async function handleCompress() {
    if (!file) return;
    const allowed = await trackStarted({ level });
    if (!allowed) return;
    cancelToken.current = { cancelled: false };
    setProcessing(true);
    setError(null);
    setResult(null);
    try {
      const { blob, pageCount } = await compressPdf(file, level, (page, total) => setProgress({ page, total }), cancelToken.current);
      // Rebuilding pages as images makes text-heavy PDFs BIGGER. Never hand the
      // visitor a file larger than the one they started with.
      if (blob.size < file.size) {
        downloadBlob(blob, `${stripExtension(file.name)}-compressed.pdf`);
        setResult({ size: blob.size, downloaded: true });
        trackDownload({ pages: pageCount });
      } else {
        setResult({ size: blob.size, downloaded: false });
      }
      trackCompleted({ level, pages: pageCount, smaller: blob.size < file.size });
    } catch (e) {
      if (e instanceof CompressError && e.code === "cancelled") return;
      setError(e instanceof CompressError ? t(e.code === "password" ? "errorPassword" : "errorInvalid") : t("compressionFailed"));
      trackFailed(e instanceof CompressError ? e.code : "compress");
    } finally {
      setProcessing(false);
      setProgress(null);
    }
  }

  function handleCancel() {
    cancelToken.current.cancelled = true;
  }

  function reset() {
    cancelToken.current.cancelled = true;
    setFile(null);
    setResult(null);
    setError(null);
  }

  const doneMessage = (() => {
    if (!result || !file) return null;
    const sizes = { original: formatBytes(file.size), size: formatBytes(result.size) };
    if (result.downloaded) {
      return t("doneSmaller", { ...sizes, percent: Math.max(1, Math.round((1 - result.size / file.size) * 100)) });
    }
    return level === "high" ? t("doneNotSmaller", sizes) : `${t("doneNotSmaller", sizes)} ${t("tryHigher")}`;
  })();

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
      onCancel={handleCancel}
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

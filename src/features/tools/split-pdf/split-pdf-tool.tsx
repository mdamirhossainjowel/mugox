"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Info } from "lucide-react";
import type { PDFDocument } from "pdf-lib";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SinglePdfToolShell } from "@/components/tools/single-pdf-tool-shell";
import { downloadBlob, formatBytes } from "@/lib/tools/file-utils";
import { PageRangeError, rangeErrorMessage } from "@/lib/tools/page-ranges";
import { PdfLoadError, loadEditablePdf, pdfLoadErrorMessage } from "@/lib/tools/pdf-errors";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { planSplit, splitPdf, SplitCancelled, type SplitCancelToken, type SplitMode } from "./split-pdf";

const TOOL_SLUG = "split-pdf";

export default function SplitPdfTool() {
  const t = useTranslations("tools.split_pdf");
  const tCommon = useTranslations("tools.common");
  const { limitState, trackStarted, trackCompleted, trackFailed, trackDownload } = useToolTracking(TOOL_SLUG);

  const [file, setFile] = React.useState<File | null>(null);
  // The PDF is parsed once, when it is chosen, and reused for the split.
  const docRef = React.useRef<PDFDocument | null>(null);
  const [pageCount, setPageCount] = React.useState<number | null>(null);
  const [mode, setMode] = React.useState<SplitMode>("extract");
  const [ranges, setRanges] = React.useState("");
  const [perFile, setPerFile] = React.useState("1");
  const [processing, setProcessing] = React.useState(false);
  const [progress, setProgress] = React.useState<{ current: number; total: number } | null>(null);
  const [done, setDone] = React.useState<{ files: number; size: number } | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const cancelToken = React.useRef<SplitCancelToken>({ cancelled: false });

  async function handleFile(f: File) {
    setError(null);
    setDone(null);
    setFile(f);
    setPageCount(null);
    try {
      const doc = await loadEditablePdf(f);
      docRef.current = doc;
      setPageCount(doc.getPageCount());
    } catch (e) {
      setError(e instanceof PdfLoadError ? pdfLoadErrorMessage(e, tCommon) : t("readFailed"));
      setFile(null);
    }
  }

  // What the current settings would produce, worked out as the visitor types.
  const plan = React.useMemo(() => {
    if (pageCount === null) return null;
    const needsRanges = mode !== "every";
    if (needsRanges && ranges.trim() === "") return null;
    try {
      return { groups: planSplit(mode, pageCount, { ranges, perFile: parseInt(perFile, 10) }), error: null };
    } catch (e) {
      if (e instanceof PageRangeError) return { groups: null, error: rangeErrorMessage(e, tCommon) };
      throw e;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, ranges, perFile, pageCount]);

  const perFileValid = mode !== "every" || (/^\d+$/.test(perFile) && parseInt(perFile, 10) >= 1);

  async function handleSplit() {
    if (!file || !docRef.current || !plan?.groups) return;
    const allowed = await trackStarted({ mode });
    if (!allowed) return;
    cancelToken.current = { cancelled: false };
    setProcessing(true);
    setError(null);
    setDone(null);
    try {
      const result = await splitPdf(
        docRef.current,
        file.name,
        plan.groups,
        (current, total) => setProgress({ current, total }),
        cancelToken.current,
      );
      downloadBlob(result.blob, result.filename);
      setDone({ files: result.files, size: result.blob.size });
      trackCompleted({ mode, files: result.files });
      trackDownload({ files: result.files });
    } catch (e) {
      if (e instanceof SplitCancelled) return;
      setError(t("splitFailed"));
      trackFailed("split");
    } finally {
      setProcessing(false);
      setProgress(null);
    }
  }

  function reset() {
    cancelToken.current.cancelled = true;
    docRef.current = null;
    setFile(null);
    setPageCount(null);
    setRanges("");
    setPerFile("1");
    setMode("extract");
    setDone(null);
    setError(null);
  }

  const modes: { id: SplitMode; label: string }[] = [
    { id: "extract", label: t("modeExtract") },
    { id: "ranges", label: t("modeRanges") },
    { id: "every", label: t("modeEvery") },
  ];

  const summary = (() => {
    if (!plan?.groups || pageCount === null) return null;
    if (mode === "extract") return t("summaryPages", { count: plan.groups[0].length, total: pageCount });
    return t("summaryFiles", { files: plan.groups.length });
  })();

  return (
    <SinglePdfToolShell
      file={file}
      onFile={handleFile}
      onReset={reset}
      processing={processing}
      progressLabel={progress ? t("creatingFile", { current: progress.current, total: progress.total }) : null}
      doneMessage={done ? `${t("doneMessage")} ${t("doneDetail", { files: done.files, size: formatBytes(done.size) })}` : null}
      error={error}
      onSubmit={handleSplit}
      submitLabel={t("splitButton")}
      submitDisabled={!plan?.groups || !perFileValid}
      dropzoneTitle={t("dropzoneTitle")}
      dropzoneHint={t("dropzoneHint")}
      newFileLabel={t("newFile")}
      limitState={limitState}
      onCancel={() => {
        cancelToken.current.cancelled = true;
      }}
    >
      {pageCount !== null && (
        <div className="space-y-4 rounded-xl border border-border bg-surface p-4">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3" role="radiogroup" aria-label={t("modeLabel")}>
            {modes.map(({ id, label }) => (
              <button
                key={id}
                role="radio"
                aria-checked={mode === id}
                onClick={() => setMode(id)}
                className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                  mode === id ? "border-accent bg-accent/10 text-accent" : "border-border text-ink-muted hover:bg-surface-raised"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <p className="text-xs text-ink-muted">{t(mode === "extract" ? "modeExtractHint" : mode === "ranges" ? "modeRangesHint" : "modeEveryHint")}</p>

          {mode !== "every" ? (
            <div>
              <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("pagesToExtract")}</Label>
              <Input
                value={ranges}
                onChange={(e) => setRanges(e.target.value)}
                placeholder={t(mode === "ranges" ? "rangesPlaceholder" : "rangePlaceholder")}
                inputMode="text"
                dir="ltr"
              />
              <p className="mt-1.5 text-xs text-ink-faint">{t("pageCountHint", { count: pageCount })}</p>
            </div>
          ) : (
            <div>
              <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("perFileLabel")}</Label>
              <Input
                value={perFile}
                onChange={(e) => setPerFile(e.target.value.replace(/\D/g, ""))}
                inputMode="numeric"
                dir="ltr"
                className="max-w-[8rem]"
              />
              <p className="mt-1.5 text-xs text-ink-faint">{t("pageCountHint", { count: pageCount })}</p>
            </div>
          )}

          {plan?.error && (
            <p className="text-xs text-danger" role="alert">
              {plan.error}
            </p>
          )}
          {summary && !plan?.error && <p className="text-xs font-medium text-ink">{summary}</p>}
        </div>
      )}

      <div className="flex items-start gap-2 rounded-lg bg-accent/10 px-3 py-2.5 text-xs text-accent">
        <Info className="mt-0.5 size-3.5 shrink-0" />
        <span>{t("disclosure")}</span>
      </div>
    </SinglePdfToolShell>
  );
}

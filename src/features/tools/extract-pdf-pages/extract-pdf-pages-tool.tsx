"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SinglePdfToolShell } from "@/components/tools/single-pdf-tool-shell";
import { downloadBlob, stripExtension } from "@/lib/tools/file-utils";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { PageRangeError, rangeErrorMessage } from "@/lib/tools/page-ranges";
import { PdfLoadError, pdfLoadErrorMessage } from "@/lib/tools/pdf-errors";
import { getPdfPageCount, extractPdfPages } from "./extract-pdf-pages";

const TOOL_SLUG = "extract-pdf-pages";

export default function ExtractPdfPagesTool() {
  const tCommon = useTranslations("tools.common");
  const t = useTranslations("tools.extract_pdf_pages");
  const { limitState, trackStarted, trackCompleted, trackFailed, trackDownload } = useToolTracking(TOOL_SLUG);

  const [file, setFile] = React.useState<File | null>(null);
  const [pageCount, setPageCount] = React.useState<number | null>(null);
  const [ranges, setRanges] = React.useState("");
  const [processing, setProcessing] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleFile(f: File) {
    setError(null);
    setDone(false);
    setFile(f);
    setPageCount(null);
    try {
      setPageCount(await getPdfPageCount(f));
    } catch (e) {
      setError(e instanceof PdfLoadError ? pdfLoadErrorMessage(e, tCommon) : t("readFailed"));
      setFile(null);
    }
  }

  async function handleExtract() {
    if (!file || pageCount === null) return;
    const allowed = await trackStarted();
    if (!allowed) return;
    setProcessing(true);
    setError(null);
    setDone(false);
    try {
      const blob = await extractPdfPages(file, ranges, pageCount);
      downloadBlob(blob, `${stripExtension(file.name)}-extracted.pdf`);
      setDone(true);
      trackCompleted();
      trackDownload();
    } catch (e) {
      setError(
        e instanceof PageRangeError
          ? rangeErrorMessage(e, tCommon)
          : e instanceof PdfLoadError
            ? pdfLoadErrorMessage(e, tCommon)
            : t("extractFailed"),
      );
      trackFailed("extract");
    } finally {
      setProcessing(false);
    }
  }

  function reset() {
    setFile(null);
    setPageCount(null);
    setRanges("");
    setDone(false);
    setError(null);
  }

  return (
    <SinglePdfToolShell
      file={file}
      onFile={handleFile}
      onReset={reset}
      processing={processing}
      doneMessage={done ? t("doneMessage") : null}
      error={error}
      onSubmit={handleExtract}
      submitLabel={t("extractButton")}
      submitDisabled={ranges.trim() === ""}
      dropzoneTitle={t("dropzoneTitle")}
      dropzoneHint={t("dropzoneHint")}
      newFileLabel={t("newFile")}
      limitState={limitState}
    >
      {pageCount !== null && (
        <div className="rounded-xl border border-border bg-surface p-4">
          <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("pagesToExtract")}</Label>
          <Input value={ranges} onChange={(e) => setRanges(e.target.value)} placeholder={t("rangePlaceholder")} />
          <p className="mt-1.5 text-xs text-ink-faint">{t("pageCountHint", { count: pageCount })}</p>
        </div>
      )}
    </SinglePdfToolShell>
  );
}

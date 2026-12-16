"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { PDFDocument } from "pdf-lib";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SinglePdfToolShell } from "@/components/tools/single-pdf-tool-shell";
import { PdfPageSelector } from "@/components/tools/pdf-page-picker";
import { downloadBlob, formatBytes, stripExtension } from "@/lib/tools/file-utils";
import { PageRangeError, pageLabel, parsePageRanges, rangeErrorMessage } from "@/lib/tools/page-ranges";
import { PdfLoadError, loadEditablePdf, pdfLoadErrorMessage } from "@/lib/tools/pdf-errors";
import { loadPdfDocument } from "@/lib/tools/pdfjs-client";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { extractPdfPages } from "./extract-pdf-pages";

const TOOL_SLUG = "extract-pdf-pages";
type PreviewPdf = Awaited<ReturnType<typeof loadPdfDocument>>;

export default function ExtractPdfPagesTool() {
  const tCommon = useTranslations("tools.common");
  const t = useTranslations("tools.extract_pdf_pages");
  const { limitState, trackStarted, trackCompleted, trackFailed, trackDownload } = useToolTracking(TOOL_SLUG);

  const [file, setFile] = React.useState<File | null>(null);
  // Parsed once when the file is chosen: `doc` does the editing, `preview` draws the thumbnails.
  const docRef = React.useRef<PDFDocument | null>(null);
  const [preview, setPreview] = React.useState<PreviewPdf | null>(null);
  const [pageCount, setPageCount] = React.useState<number | null>(null);
  const [ranges, setRanges] = React.useState("");
  const [processing, setProcessing] = React.useState(false);
  const [done, setDone] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const closePreview = React.useCallback((pdf: PreviewPdf | null) => {
    if (pdf) void pdf.loadingTask.destroy();
  }, []);
  React.useEffect(() => () => closePreview(preview), [preview, closePreview]);

  async function handleFile(f: File) {
    setError(null);
    setDone(null);
    setFile(f);
    setPageCount(null);
    setPreview(null);
    setRanges("");
    try {
      const doc = await loadEditablePdf(f);
      docRef.current = doc;
      setPageCount(doc.getPageCount());
      // Thumbnails are a convenience; if they cannot be drawn the text box still works.
      loadPdfDocument(f).then(setPreview, () => setPreview(null));
    } catch (e) {
      setError(e instanceof PdfLoadError ? pdfLoadErrorMessage(e, tCommon) : t("readFailed"));
      setFile(null);
    }
  }

  const selection = React.useMemo(() => {
    if (pageCount === null || ranges.trim() === "") return { pages: [] as number[], error: null };
    try {
      return { pages: parsePageRanges(ranges, pageCount), error: null };
    } catch (e) {
      if (e instanceof PageRangeError) return { pages: [] as number[], error: rangeErrorMessage(e, tCommon) };
      throw e;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ranges, pageCount]);

  async function handleExtract() {
    if (!file || !docRef.current || selection.pages.length === 0) return;
    const allowed = await trackStarted();
    if (!allowed) return;
    setProcessing(true);
    setError(null);
    setDone(null);
    try {
      const blob = await extractPdfPages(docRef.current, selection.pages);
      const width = String(pageCount ?? 1).length;
      downloadBlob(blob, `${stripExtension(file.name)}-pages-${pageLabel(selection.pages, width)}.pdf`);
      setDone(`${t("doneMessage")} ${t("doneDetail", { count: selection.pages.length, size: formatBytes(blob.size) })}`);
      trackCompleted({ pages: selection.pages.length });
      trackDownload({ pages: selection.pages.length });
    } catch {
      setError(t("extractFailed"));
      trackFailed("extract");
    } finally {
      setProcessing(false);
    }
  }

  function reset() {
    docRef.current = null;
    setFile(null);
    setPageCount(null);
    setPreview(null);
    setRanges("");
    setDone(null);
    setError(null);
  }

  const summary = selection.pages.length > 0 && pageCount !== null ? t("summaryExtract", { count: selection.pages.length, total: pageCount }) : null;

  return (
    <SinglePdfToolShell
      file={file}
      onFile={handleFile}
      onReset={reset}
      processing={processing}
      doneMessage={done}
      error={error}
      onSubmit={handleExtract}
      submitLabel={t("extractButton")}
      submitDisabled={selection.pages.length === 0 || selection.error !== null}
      dropzoneTitle={t("dropzoneTitle")}
      dropzoneHint={t("dropzoneHint")}
      newFileLabel={t("newFile")}
      limitState={limitState}
    >
      {pageCount !== null && (
        <div className="rounded-xl border border-border bg-surface p-4">
          {preview ? (
            <PdfPageSelector
              pdf={preview}
              pageCount={pageCount}
              value={ranges}
              onChange={setRanges}
              selected={selection.pages}
              variant="keep"
              label={t("pagesToExtract")}
              placeholder={t("rangePlaceholder")}
              hint={t("pageCountHint", { count: pageCount })}
              error={selection.error}
              summary={summary}
            />
          ) : (
            <>
              <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("pagesToExtract")}</Label>
              <Input value={ranges} onChange={(e) => setRanges(e.target.value)} placeholder={t("rangePlaceholder")} dir="ltr" />
              <p className="mt-1.5 text-xs text-ink-faint">{t("pageCountHint", { count: pageCount })}</p>
              {selection.error && (
                <p className="mt-1.5 text-xs text-danger" role="alert">
                  {selection.error}
                </p>
              )}
              {summary && !selection.error && <p className="mt-1.5 text-xs font-medium text-ink">{summary}</p>}
            </>
          )}
        </div>
      )}
    </SinglePdfToolShell>
  );
}

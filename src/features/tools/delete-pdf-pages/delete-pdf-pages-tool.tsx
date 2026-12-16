"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { PDFDocument } from "pdf-lib";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SinglePdfToolShell } from "@/components/tools/single-pdf-tool-shell";
import { PdfPageSelector } from "@/components/tools/pdf-page-picker";
import { downloadBlob, formatBytes, stripExtension } from "@/lib/tools/file-utils";
import { PageRangeError, parsePageRanges, rangeErrorMessage } from "@/lib/tools/page-ranges";
import { PdfLoadError, loadEditablePdf, pdfLoadErrorMessage } from "@/lib/tools/pdf-errors";
import { loadPdfDocument } from "@/lib/tools/pdfjs-client";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { deletePdfPages } from "./delete-pdf-pages";

const TOOL_SLUG = "delete-pdf-pages";
type PreviewPdf = Awaited<ReturnType<typeof loadPdfDocument>>;

export default function DeletePdfPagesTool() {
  const tCommon = useTranslations("tools.common");
  const t = useTranslations("tools.delete_pdf_pages");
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
      const pages = parsePageRanges(ranges, pageCount);
      // Deleting every page would leave nothing: say so while the visitor is still choosing.
      if (pages.length >= pageCount) return { pages, error: rangeErrorMessage(new PageRangeError("removesAll"), tCommon) };
      return { pages, error: null };
    } catch (e) {
      if (e instanceof PageRangeError) return { pages: [] as number[], error: rangeErrorMessage(e, tCommon) };
      throw e;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ranges, pageCount]);

  async function handleDelete() {
    if (!file || !docRef.current || selection.pages.length === 0) return;
    const allowed = await trackStarted();
    if (!allowed) return;
    setProcessing(true);
    setError(null);
    setDone(null);
    try {
      const blob = await deletePdfPages(docRef.current, selection.pages);
      downloadBlob(blob, `${stripExtension(file.name)}-edited.pdf`);
      setDone(`${t("doneMessage")} ${t("doneDetail", { count: (pageCount ?? 0) - selection.pages.length, size: formatBytes(blob.size) })}`);
      trackCompleted({ pages: selection.pages.length });
      trackDownload({ pages: selection.pages.length });
    } catch {
      setError(t("deleteFailed"));
      trackFailed("delete");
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

  const summary = selection.pages.length > 0 && pageCount !== null ? t("summaryDelete", { count: selection.pages.length, left: pageCount - selection.pages.length }) : null;

  return (
    <SinglePdfToolShell
      file={file}
      onFile={handleFile}
      onReset={reset}
      processing={processing}
      doneMessage={done}
      error={error}
      onSubmit={handleDelete}
      submitLabel={t("deleteButton")}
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
              variant="remove"
              label={t("pagesToDelete")}
              placeholder={t("rangePlaceholder")}
              hint={t("pageCountHint", { count: pageCount })}
              error={selection.error}
              summary={summary}
            />
          ) : (
            <>
              <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("pagesToDelete")}</Label>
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

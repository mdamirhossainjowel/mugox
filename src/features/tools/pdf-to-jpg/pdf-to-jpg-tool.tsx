"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SinglePdfToolShell } from "@/components/tools/single-pdf-tool-shell";
import { downloadBlob, formatBytes } from "@/lib/tools/file-utils";
import { PageRangeError, parsePageRanges, rangeErrorMessage } from "@/lib/tools/page-ranges";
import { pdfLoadErrorMessage, PdfLoadError } from "@/lib/tools/pdf-errors";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import {
  closePdf,
  DPI_FOR,
  openPdf,
  pdfToImages,
  PdfImageError,
  type CancelToken,
  type ImageOutputFormat,
  type OpenedPdf,
  type Resolution,
} from "./pdf-to-jpg";

const TOOL_SLUG = "pdf-to-jpg";
const FORMATS: ImageOutputFormat[] = ["jpeg", "png"];
const RESOLUTIONS: Resolution[] = [1, 2, 3];

export default function PdfToJpgTool() {
  const t = useTranslations("tools.pdf_to_jpg");
  const tCommon = useTranslations("tools.common");
  const { limitState, trackStarted, trackCompleted, trackFailed, trackDownload } = useToolTracking(TOOL_SLUG);

  const [file, setFile] = React.useState<File | null>(null);
  // The PDF is opened once, when it is chosen, so the page count is known and the conversion can reuse it.
  const pdfRef = React.useRef<OpenedPdf | null>(null);
  const [pageCount, setPageCount] = React.useState<number | null>(null);
  const [format, setFormat] = React.useState<ImageOutputFormat>("jpeg");
  const [resolution, setResolution] = React.useState<Resolution>(2);
  const [pagesInput, setPagesInput] = React.useState("");
  const [processing, setProcessing] = React.useState(false);
  const [progress, setProgress] = React.useState<{ current: number; total: number } | null>(null);
  const [done, setDone] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const cancelToken = React.useRef<CancelToken>({ cancelled: false });

  React.useEffect(() => () => closePdf(pdfRef.current), []);

  function showError(e: unknown, fallback: string) {
    if (e instanceof PdfImageError && e.code !== "cancelled") {
      setError(pdfLoadErrorMessage(new PdfLoadError(e.code), tCommon));
    } else {
      setError(fallback);
    }
  }

  async function handleFile(f: File) {
    closePdf(pdfRef.current);
    pdfRef.current = null;
    setFile(f);
    setPageCount(null);
    setPagesInput("");
    setDone(null);
    setError(null);
    try {
      const pdf = await openPdf(f);
      pdfRef.current = pdf;
      setPageCount(pdf.numPages);
    } catch (e) {
      showError(e, t("convertFailed"));
      setFile(null);
    }
  }

  // Which pages the current input selects: all of them when it is empty.
  const selection = React.useMemo(() => {
    if (pageCount === null) return null;
    if (pagesInput.trim() === "") return { pages: Array.from({ length: pageCount }, (_, i) => i), error: null };
    try {
      return { pages: parsePageRanges(pagesInput, pageCount), error: null };
    } catch (e) {
      if (e instanceof PageRangeError) return { pages: null, error: rangeErrorMessage(e, tCommon) };
      throw e;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagesInput, pageCount]);

  async function handleConvert() {
    if (!file || !pdfRef.current || !selection?.pages) return;
    const allowed = await trackStarted({ format });
    if (!allowed) return;
    cancelToken.current = { cancelled: false };
    setProcessing(true);
    setError(null);
    setDone(null);
    try {
      const result = await pdfToImages(
        pdfRef.current,
        file.name,
        selection.pages,
        format,
        resolution,
        (current, total) => setProgress({ current, total }),
        cancelToken.current,
      );
      downloadBlob(result.blob, result.filename);
      const message = result.isZip ? t("doneZip", { count: result.count }) : t("doneSingle");
      setDone(`${message} ${t("doneDetail", { size: formatBytes(result.blob.size) })}`);
      trackCompleted({ format, pages: result.count, dpi: DPI_FOR[resolution] });
      trackDownload({ pages: result.count });
    } catch (e) {
      if (e instanceof PdfImageError && e.code === "cancelled") return;
      showError(e, t("convertFailed"));
      trackFailed("convert");
    } finally {
      setProcessing(false);
      setProgress(null);
    }
  }

  function reset() {
    cancelToken.current.cancelled = true;
    closePdf(pdfRef.current);
    pdfRef.current = null;
    setFile(null);
    setPageCount(null);
    setPagesInput("");
    setDone(null);
    setError(null);
  }

  const choice = (active: boolean) =>
    `flex-1 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
      active ? "border-accent bg-accent/10 text-accent" : "border-border text-ink-muted hover:border-border-strong"
    }`;

  return (
    <SinglePdfToolShell
      file={file}
      onFile={handleFile}
      onReset={reset}
      processing={processing}
      progressLabel={progress ? t("renderingPage", { page: progress.current, total: progress.total }) : null}
      doneMessage={done}
      error={error}
      onSubmit={handleConvert}
      submitLabel={t("convertButton")}
      submitDisabled={!selection?.pages}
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
          <div>
            <Label className="mb-1.5 block text-xs font-semibold text-ink-muted">{t("pagesLabel")}</Label>
            <Input
              value={pagesInput}
              onChange={(e) => setPagesInput(e.target.value)}
              placeholder={t("pagesPlaceholder")}
              inputMode="text"
              dir="ltr"
            />
            <p className="mt-1.5 text-xs text-ink-faint">{t("pagesHint", { count: pageCount })}</p>
            {selection?.error && (
              <p className="mt-1.5 text-xs text-danger" role="alert">
                {selection.error}
              </p>
            )}
            {selection?.pages && (
              <p className="mt-1.5 text-xs font-medium text-ink">{t("selectedSummary", { count: selection.pages.length })}</p>
            )}
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold text-ink-muted">{t("formatLabel")}</p>
            <div className="flex gap-2" role="radiogroup" aria-label={t("formatLabel")}>
              {FORMATS.map((f) => (
                <button key={f} role="radio" aria-checked={format === f} onClick={() => setFormat(f)} className={choice(format === f)}>
                  {f === "jpeg" ? "JPG" : "PNG"}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold text-ink-muted">{t("qualityLabel")}</p>
            <div className="flex gap-2" role="radiogroup" aria-label={t("qualityLabel")}>
              {RESOLUTIONS.map((r) => (
                <button key={r} role="radio" aria-checked={resolution === r} onClick={() => setResolution(r)} className={choice(resolution === r)}>
                  {t(`scales.${r}`)}
                  <span className="block text-[11px] font-normal opacity-70" dir="ltr">
                    {DPI_FOR[r]} DPI
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </SinglePdfToolShell>
  );
}

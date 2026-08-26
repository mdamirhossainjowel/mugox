"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { AlertCircle, Download, FileDown, FileText, Info, Loader2, RotateCcw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileDropzone } from "@/components/tools/file-dropzone";
import { UsageLimitBanner } from "@/components/tools/usage-limit-banner";
import { formatBytes, downloadBlob, stripExtension } from "@/lib/tools/file-utils";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { runPdfOcr, pageTextsToPlainText, pageTextsToDocx } from "./pdf-ocr";

const TOOL_SLUG = "pdf-ocr";

export default function PdfOcrTool() {
  const t = useTranslations("tools.pdf_ocr");
  const { limitState, trackStarted, trackCompleted, trackFailed, trackDownload } = useToolTracking(TOOL_SLUG);

  const [file, setFile] = React.useState<File | null>(null);
  const [processing, setProcessing] = React.useState(false);
  const [status, setStatus] = React.useState("");
  const [pageTexts, setPageTexts] = React.useState<string[] | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  function handleFiles(files: File[]) {
    setFile(files[0]);
    setPageTexts(null);
    setError(null);
  }

  function statusLabel(): string {
    if (status === "loading") return t("loadingEngine");
    if (status.startsWith("rendering:")) {
      const [, page, total] = status.split(":");
      return t("renderingPage", { page, total });
    }
    if (status.startsWith("recognizing:")) {
      const [, pct] = status.split(":");
      return t("readingText", { percent: pct });
    }
    return "";
  }

  async function handleRunOcr() {
    if (!file) return;
    const allowed = await trackStarted();
    if (!allowed) return;
    setProcessing(true);
    setError(null);
    setPageTexts(null);
    try {
      const results = await runPdfOcr(file, setStatus);
      setPageTexts(results);
      trackCompleted({ pages: results.length });
    } catch {
      setError(t("ocrFailed"));
      trackFailed("ocr");
    } finally {
      setProcessing(false);
      setStatus("");
    }
  }

  function downloadTxt() {
    if (!pageTexts || !file) return;
    const text = pageTextsToPlainText(pageTexts);
    downloadBlob(new Blob([text], { type: "text/plain" }), `${stripExtension(file.name)}-ocr.txt`);
    trackDownload({ format: "txt" });
  }

  async function downloadDocx() {
    if (!pageTexts || !file) return;
    const blob = await pageTextsToDocx(pageTexts);
    downloadBlob(blob, `${stripExtension(file.name)}-ocr.docx`);
    trackDownload({ format: "docx" });
  }

  function reset() {
    setFile(null);
    setPageTexts(null);
    setError(null);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2 rounded-lg bg-accent/10 px-3 py-2.5 text-xs text-accent">
        <Info className="mt-0.5 size-3.5 shrink-0" />
        <span>{t("disclosure")}</span>
      </div>

      {limitState && limitState.remaining <= 2 && <UsageLimitBanner remaining={limitState.remaining} limit={limitState.limit} />}

      {!file ? (
        <FileDropzone accept="application/pdf,.pdf" title={t("dropzoneTitle")} hint={t("dropzoneHint")} onFiles={handleFiles} />
      ) : (
        <Card className="space-y-4 p-6">
          <div className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent/10">
              <FileText className="size-5 text-accent" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">{file.name}</p>
              <p className="text-xs text-ink-muted">{formatBytes(file.size)}</p>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">
              <AlertCircle className="size-4 shrink-0" />
              {error}
            </div>
          )}

          {processing && status && <p className="text-xs text-ink-muted">{statusLabel()}</p>}

          {pageTexts && !error && (
            <div className="max-h-64 overflow-y-auto rounded-xl border border-border bg-surface p-3">
              <pre className="whitespace-pre-wrap font-sans text-xs text-ink-muted">
                {pageTexts.map((text, i) => `--- ${t("page")} ${i + 1} ---\n${text}`).join("\n\n")}
              </pre>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {!pageTexts ? (
              <Button onClick={handleRunOcr} disabled={processing}>
                {processing ? <Loader2 className="size-3.5 animate-spin" /> : <Download className="size-3.5" />}
                {t("runOcrButton")}
              </Button>
            ) : (
              <>
                <Button onClick={downloadTxt} variant="outline">
                  <FileDown className="size-3.5" />
                  {t("downloadTxt")}
                </Button>
                <Button onClick={downloadDocx} variant="outline">
                  <FileDown className="size-3.5" />
                  {t("downloadDocx")}
                </Button>
              </>
            )}
            <Button variant="ghost" onClick={reset}>
              <RotateCcw className="size-3.5" />
              {t("newFile")}
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}

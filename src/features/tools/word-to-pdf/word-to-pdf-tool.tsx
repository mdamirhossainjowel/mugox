"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { AlertCircle, Check, Download, FileText, Loader2, RotateCcw, Info } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileDropzone } from "@/components/tools/file-dropzone";
import { formatBytes, downloadBlob, stripExtension } from "@/lib/tools/file-utils";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { wordToPdf } from "./word-to-pdf";

const TOOL_SLUG = "word-to-pdf";
const DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export default function WordToPdfTool() {
  const t = useTranslations("tools.word_to_pdf");
  const { trackStarted, trackCompleted, trackFailed, trackDownload } = useToolTracking(TOOL_SLUG);

  const [file, setFile] = React.useState<File | null>(null);
  const [processing, setProcessing] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  function handleFiles(files: File[]) {
    const f = files[0];
    if (!f.name.toLowerCase().endsWith(".docx")) {
      setError(t("invalidFile"));
      return;
    }
    setFile(f);
    setDone(false);
    setError(null);
  }

  async function handleConvert() {
    if (!file) return;
    const allowed = await trackStarted();
    if (!allowed) return;
    setProcessing(true);
    setError(null);
    setDone(false);
    try {
      const blob = await wordToPdf(file);
      downloadBlob(blob, `${stripExtension(file.name)}.pdf`);
      setDone(true);
      trackCompleted();
      trackDownload();
    } catch (e) {
      setError(e instanceof Error ? e.message : t("convertFailed"));
      trackFailed("convert");
    } finally {
      setProcessing(false);
    }
  }

  function reset() {
    setFile(null);
    setDone(false);
    setError(null);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2 rounded-lg bg-accent/10 px-3 py-2.5 text-xs text-accent">
        <Info className="mt-0.5 size-3.5 shrink-0" />
        <span>{t("disclosure")}</span>
      </div>

      {!file ? (
        <FileDropzone accept={`.docx,${DOCX_MIME}`} title={t("dropzoneTitle")} hint={t("dropzoneHint")} onFiles={handleFiles} />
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

          {done && !error && (
            <div className="flex items-center gap-2 rounded-xl bg-success/10 px-4 py-3 text-sm font-medium text-success">
              <Check className="size-4 shrink-0" />
              {t("doneMessage")}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <Button onClick={handleConvert} disabled={processing}>
              {processing ? <Loader2 className="size-3.5 animate-spin" /> : <Download className="size-3.5" />}
              {t("convertButton")}
            </Button>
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

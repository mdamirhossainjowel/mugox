"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Info } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SinglePdfToolShell } from "@/components/tools/single-pdf-tool-shell";
import { downloadBlob } from "@/lib/tools/file-utils";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { getPdfPageCount, splitPdf } from "./split-pdf";

const TOOL_SLUG = "split-pdf";

export default function SplitPdfTool() {
  const t = useTranslations("tools.split_pdf");
  const { limitState, trackStarted, trackCompleted, trackFailed, trackDownload } = useToolTracking(TOOL_SLUG);

  const [file, setFile] = React.useState<File | null>(null);
  const [pageCount, setPageCount] = React.useState<number | null>(null);
  const [ranges, setRanges] = React.useState("");
  const [everyPage, setEveryPage] = React.useState(false);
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
    } catch {
      setError(t("readFailed"));
      setFile(null);
    }
  }

  async function handleSplit() {
    if (!file || pageCount === null) return;
    const allowed = await trackStarted();
    if (!allowed) return;
    setProcessing(true);
    setError(null);
    setDone(false);
    try {
      const { blob, filename } = await splitPdf(file, pageCount, { everyPage, ranges });
      downloadBlob(blob, filename);
      setDone(true);
      trackCompleted({ everyPage });
      trackDownload();
    } catch (e) {
      setError(e instanceof Error ? e.message : t("splitFailed"));
      trackFailed("split");
    } finally {
      setProcessing(false);
    }
  }

  function reset() {
    setFile(null);
    setPageCount(null);
    setRanges("");
    setEveryPage(false);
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
      onSubmit={handleSplit}
      submitLabel={t("splitButton")}
      submitDisabled={!everyPage && ranges.trim() === ""}
      dropzoneTitle={t("dropzoneTitle")}
      dropzoneHint={t("dropzoneHint")}
      newFileLabel={t("newFile")}
      limitState={limitState}
    >
      {pageCount !== null && (
        <div className="space-y-3 rounded-xl border border-border bg-surface p-4">
          <div className="flex gap-2">
            <button
              onClick={() => setEveryPage(false)}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                !everyPage ? "border-accent bg-accent/10 text-accent" : "border-border text-ink-muted hover:bg-surface-raised"
              }`}
            >
              {t("customRange")}
            </button>
            <button
              onClick={() => setEveryPage(true)}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                everyPage ? "border-accent bg-accent/10 text-accent" : "border-border text-ink-muted hover:bg-surface-raised"
              }`}
            >
              {t("splitEveryPage")}
            </button>
          </div>

          {!everyPage && (
            <div>
              <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("pagesToExtract")}</Label>
              <Input value={ranges} onChange={(e) => setRanges(e.target.value)} placeholder={t("rangePlaceholder")} />
              <p className="mt-1.5 text-xs text-ink-faint">{t("pageCountHint", { count: pageCount })}</p>
            </div>
          )}
        </div>
      )}

      <div className="flex items-start gap-2 rounded-lg bg-accent/10 px-3 py-2.5 text-xs text-accent">
        <Info className="mt-0.5 size-3.5 shrink-0" />
        <span>{t("disclosure")}</span>
      </div>
    </SinglePdfToolShell>
  );
}

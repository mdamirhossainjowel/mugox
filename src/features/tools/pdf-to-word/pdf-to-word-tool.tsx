"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Info } from "lucide-react";
import { SinglePdfToolShell } from "@/components/tools/single-pdf-tool-shell";
import { downloadBlob, stripExtension } from "@/lib/tools/file-utils";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { pdfToWord } from "./pdf-to-word";

const TOOL_SLUG = "pdf-to-word";

export default function PdfToWordTool() {
  const t = useTranslations("tools.pdf_to_word");
  const { limitState, trackStarted, trackCompleted, trackFailed, trackDownload } = useToolTracking(TOOL_SLUG);

  const [file, setFile] = React.useState<File | null>(null);
  const [processing, setProcessing] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  function handleFile(f: File) {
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
      const blob = await pdfToWord(file);
      downloadBlob(blob, `${stripExtension(file.name)}.docx`);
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
      <SinglePdfToolShell
        file={file}
        onFile={handleFile}
        onReset={reset}
        processing={processing}
        doneMessage={done ? t("doneMessage") : null}
        error={error}
        onSubmit={handleConvert}
        submitLabel={t("convertButton")}
        dropzoneTitle={t("dropzoneTitle")}
        dropzoneHint={t("dropzoneHint")}
        newFileLabel={t("newFile")}
        limitState={limitState}
      />
    </div>
  );
}

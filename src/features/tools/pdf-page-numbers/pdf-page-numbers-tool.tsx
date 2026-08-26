"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SinglePdfToolShell } from "@/components/tools/single-pdf-tool-shell";
import { downloadBlob, stripExtension } from "@/lib/tools/file-utils";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { addPageNumbersToPdf, POSITIONS, type PageNumberPosition } from "./add-page-numbers";

const TOOL_SLUG = "pdf-page-numbers";

export default function PdfPageNumbersTool() {
  const t = useTranslations("tools.pdf_page_numbers");
  const { limitState, trackStarted, trackCompleted, trackFailed, trackDownload } = useToolTracking(TOOL_SLUG);

  const [file, setFile] = React.useState<File | null>(null);
  const [position, setPosition] = React.useState<PageNumberPosition>("bottom-center");
  const [startNumber, setStartNumber] = React.useState(1);
  const [fontSize, setFontSize] = React.useState(12);
  const [skipFirstPage, setSkipFirstPage] = React.useState(false);
  const [processing, setProcessing] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  function handleFile(f: File) {
    setFile(f);
    setDone(false);
    setError(null);
  }

  async function handleAdd() {
    if (!file) return;
    const allowed = await trackStarted();
    if (!allowed) return;
    setProcessing(true);
    setError(null);
    setDone(false);
    try {
      const blob = await addPageNumbersToPdf(file, {
        startNumber,
        fontSize,
        margin: 28,
        color: "#000000",
        position,
        skipFirstPage,
      });
      downloadBlob(blob, `${stripExtension(file.name)}-numbered.pdf`);
      setDone(true);
      trackCompleted();
      trackDownload();
    } catch {
      setError(t("addFailed"));
      trackFailed("add_page_numbers");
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
    <SinglePdfToolShell
      file={file}
      onFile={handleFile}
      onReset={reset}
      processing={processing}
      doneMessage={done ? t("doneMessage") : null}
      error={error}
      onSubmit={handleAdd}
      submitLabel={t("addButton")}
      dropzoneTitle={t("dropzoneTitle")}
      dropzoneHint={t("dropzoneHint")}
      newFileLabel={t("newFile")}
      limitState={limitState}
    >
      <div className="space-y-4 rounded-xl border border-border bg-surface p-4">
        <div>
          <p className="mb-2 text-xs font-semibold text-ink-muted">{t("positionLabel")}</p>
          <div className="grid grid-cols-3 gap-2">
            {POSITIONS.map((pos) => (
              <button
                key={pos}
                onClick={() => setPosition(pos)}
                className={`rounded-lg border px-2 py-2 text-xs font-medium transition-colors ${
                  position === pos ? "border-accent bg-accent/10 text-accent" : "border-border text-ink-muted hover:border-border-strong"
                }`}
              >
                {t(`positions.${pos.replace("-", "_")}`)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("startNumber")}</Label>
            <Input type="number" min={0} value={startNumber} onChange={(e) => setStartNumber(Number(e.target.value))} />
          </div>
          <div>
            <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("fontSize")}</Label>
            <Input type="number" min={6} max={72} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-ink-muted">
          <input type="checkbox" checked={skipFirstPage} onChange={(e) => setSkipFirstPage(e.target.checked)} className="accent-accent" />
          {t("skipFirstPage")}
        </label>
      </div>
    </SinglePdfToolShell>
  );
}

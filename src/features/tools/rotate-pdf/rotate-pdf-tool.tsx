"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { RotateCw } from "lucide-react";
import { SinglePdfToolShell } from "@/components/tools/single-pdf-tool-shell";
import { downloadBlob, stripExtension } from "@/lib/tools/file-utils";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { rotatePdf, type RotationAngle } from "./rotate-pdf";

const TOOL_SLUG = "rotate-pdf";
const ANGLES: RotationAngle[] = [90, 180, 270];

export default function RotatePdfTool() {
  const t = useTranslations("tools.rotate_pdf");
  const { limitState, trackStarted, trackCompleted, trackFailed, trackDownload } = useToolTracking(TOOL_SLUG);

  const [file, setFile] = React.useState<File | null>(null);
  const [angle, setAngle] = React.useState<RotationAngle>(90);
  const [processing, setProcessing] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  function handleFile(f: File) {
    setFile(f);
    setDone(false);
    setError(null);
  }

  async function handleRotate() {
    if (!file) return;
    const allowed = await trackStarted({ angle });
    if (!allowed) return;
    setProcessing(true);
    setError(null);
    setDone(false);
    try {
      const blob = await rotatePdf(file, angle);
      downloadBlob(blob, `${stripExtension(file.name)}-rotated.pdf`);
      setDone(true);
      trackCompleted({ angle });
      trackDownload();
    } catch {
      setError(t("rotationFailed"));
      trackFailed("rotate");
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
      onSubmit={handleRotate}
      submitLabel={t("rotateButton")}
      dropzoneTitle={t("dropzoneTitle")}
      dropzoneHint={t("dropzoneHint")}
      newFileLabel={t("newFile")}
      limitState={limitState}
    >
      <div className="rounded-xl border border-border bg-surface p-4">
        <p className="mb-2 text-xs font-semibold text-ink-muted">{t("rotateAllPages")}</p>
        <div className="flex flex-col gap-2 sm:flex-row">
          {ANGLES.map((a) => (
            <button
              key={a}
              onClick={() => setAngle(a)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                angle === a ? "border-accent bg-accent/10 text-accent" : "border-border text-ink-muted hover:border-border-strong"
              }`}
            >
              <RotateCw className="size-3.5" />
              {t(`angles.${a}`)}
            </button>
          ))}
        </div>
      </div>
    </SinglePdfToolShell>
  );
}

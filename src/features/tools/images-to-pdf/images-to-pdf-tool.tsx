"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { AlertCircle, Check, Download, GripVertical, Loader2, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileDropzone } from "@/components/tools/file-dropzone";
import { UsageLimitBanner } from "@/components/tools/usage-limit-banner";
import { formatBytes, downloadBlob } from "@/lib/tools/file-utils";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { isSupportedImage, imagesToPdf } from "./images-to-pdf";

const TOOL_SLUG = "images-to-pdf";
const MAX_EACH_BYTES = 20 * 1024 * 1024;
const MAX_FILES = 40;

interface ImgFile {
  id: string;
  file: File;
  previewUrl: string;
}

let idCounter = 0;
const nextId = () => String((idCounter += 1));

export default function ImagesToPdfTool() {
  const t = useTranslations("tools.images_to_pdf");
  const { limitState, trackStarted, trackCompleted, trackFailed, trackDownload } = useToolTracking(TOOL_SLUG);

  const [files, setFiles] = React.useState<ImgFile[]>([]);
  const [processing, setProcessing] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [draggingId, setDraggingId] = React.useState<string | null>(null);
  const [dragOverId, setDragOverId] = React.useState<string | null>(null);

  function addFiles(incoming: File[]) {
    const valid: ImgFile[] = [];
    let hadInvalid = false;
    incoming.forEach((f) => {
      if (isSupportedImage(f) && f.size <= MAX_EACH_BYTES) {
        valid.push({ id: nextId(), file: f, previewUrl: URL.createObjectURL(f) });
      } else {
        hadInvalid = true;
      }
    });
    setError(hadInvalid ? t("someFilesSkipped") : null);
    setFiles((prev) => [...prev, ...valid].slice(0, MAX_FILES));
    setDone(false);
    if (valid.length) void trackStarted({ count: valid.length });
  }

  function remove(id: string) {
    setFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((f) => f.id !== id);
    });
  }

  function onDrop(targetId: string) {
    if (!draggingId || draggingId === targetId) return;
    setFiles((prev) => {
      const arr = [...prev];
      const fromIdx = arr.findIndex((f) => f.id === draggingId);
      const toIdx = arr.findIndex((f) => f.id === targetId);
      const [item] = arr.splice(fromIdx, 1);
      arr.splice(toIdx, 0, item);
      return arr;
    });
    setDraggingId(null);
    setDragOverId(null);
  }

  async function handleConvert() {
    if (files.length === 0) return;
    setProcessing(true);
    setError(null);
    setDone(false);
    try {
      const blob = await imagesToPdf(files.map((f) => f.file));
      downloadBlob(blob, "images.pdf");
      setDone(true);
      trackCompleted({ files: files.length });
      trackDownload({ files: files.length });
    } catch {
      setError(t("convertFailed"));
      trackFailed("convert");
    } finally {
      setProcessing(false);
    }
  }

  const totalSize = files.reduce((s, f) => s + f.file.size, 0);

  return (
    <div className="space-y-4">
      {limitState && limitState.remaining <= 2 && <UsageLimitBanner remaining={limitState.remaining} limit={limitState.limit} />}

      <FileDropzone accept="image/jpeg,image/png" multiple title={t("dropzoneTitle")} hint={t("dropzoneHint")} onFiles={addFiles} />

      {files.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-ink-faint">{t("fileListSummary", { count: files.length, size: formatBytes(totalSize) })}</p>
          {files.map((f, i) => (
            <div
              key={f.id}
              draggable
              onDragStart={() => setDraggingId(f.id)}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverId(f.id);
              }}
              onDrop={() => onDrop(f.id)}
              onDragEnd={() => {
                setDraggingId(null);
                setDragOverId(null);
              }}
              className={`flex items-center gap-3 rounded-xl border bg-surface px-3 py-2.5 transition-colors ${
                dragOverId === f.id ? "border-accent bg-accent/10" : "border-border"
              } ${draggingId === f.id ? "opacity-40" : ""}`}
            >
              <GripVertical className="size-4 shrink-0 cursor-grab text-ink-faint" />
              <span className="w-5 shrink-0 text-xs font-medium tabular-nums text-ink-faint">{i + 1}</span>
              {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL thumbnail */}
              <img src={f.previewUrl} alt="" className="size-9 shrink-0 rounded-md object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">{f.file.name}</p>
                <p className="text-xs text-ink-faint">{formatBytes(f.file.size)}</p>
              </div>
              <button
                onClick={() => remove(f.id)}
                aria-label={t("removeFile", { name: f.file.name })}
                className="shrink-0 rounded-full p-1 text-ink-faint transition-colors hover:bg-danger/10 hover:text-danger"
              >
                <X className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">
          <AlertCircle className="size-4 shrink-0" />
          {error}
        </div>
      )}

      {done && (
        <div className="flex items-center gap-2 rounded-xl bg-success/10 px-4 py-3 text-sm font-medium text-success">
          <Check className="size-4 shrink-0" />
          {t("doneMessage")}
        </div>
      )}

      {files.length > 0 && (
        <Card className="p-0">
          <Button onClick={handleConvert} disabled={processing} className="m-4 w-auto">
            {processing ? <Loader2 className="size-3.5 animate-spin" /> : <Download className="size-3.5" />}
            {t("convertButton", { count: files.length })}
          </Button>
        </Card>
      )}
    </div>
  );
}

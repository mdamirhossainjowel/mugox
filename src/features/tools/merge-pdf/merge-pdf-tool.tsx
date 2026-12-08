"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { AlertCircle, Check, ChevronDown, ChevronUp, Download, GripVertical, Loader2, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileDropzone } from "@/components/tools/file-dropzone";
import { UsageLimitBanner } from "@/components/tools/usage-limit-banner";
import { formatBytes, downloadBlob } from "@/lib/tools/file-utils";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { MergeError, mergePdfs } from "./merge-pdf";

const TOOL_SLUG = "merge-pdf";
const MAX_FILES = 20;
/** Everything is merged in browser memory; past this a phone tab is likely to crash. */
const MAX_TOTAL_BYTES = 250 * 1024 * 1024;

interface PdfFile {
  id: string;
  file: File;
}

let idCounter = 0;
const nextId = () => String((idCounter += 1));

export default function MergePdfTool() {
  const t = useTranslations("tools.merge_pdf");
  const { limitState, trackStarted, trackCompleted, trackFailed, trackDownload } = useToolTracking(TOOL_SLUG);

  const [files, setFiles] = React.useState<PdfFile[]>([]);
  const [processing, setProcessing] = React.useState(false);
  const [done, setDone] = React.useState<{ files: number; pages: number; size: number } | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [draggingId, setDraggingId] = React.useState<string | null>(null);
  const [dragOverId, setDragOverId] = React.useState<string | null>(null);

  function addFiles(incoming: File[]) {
    const valid: PdfFile[] = [];
    let skippedType = false;
    let hitCountLimit = false;
    let hitSizeLimit = false;
    let count = files.length;
    let bytes = files.reduce((sum, f) => sum + f.file.size, 0);

    for (const f of incoming) {
      if (!(f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"))) {
        skippedType = true;
      } else if (count >= MAX_FILES) {
        hitCountLimit = true;
      } else if (bytes + f.size > MAX_TOTAL_BYTES) {
        hitSizeLimit = true;
      } else {
        valid.push({ id: nextId(), file: f });
        count += 1;
        bytes += f.size;
      }
    }

    // Say what was left out instead of dropping files silently.
    if (hitCountLimit) setError(t("tooMany", { max: MAX_FILES }));
    else if (hitSizeLimit) setError(t("tooLarge", { max: MAX_TOTAL_BYTES / (1024 * 1024) }));
    else setError(skippedType ? t("someFilesSkipped") : null);

    setFiles((prev) => [...prev, ...valid]);
    setDone(null);
  }

  function move(id: string, direction: -1 | 1) {
    setFiles((prev) => {
      const from = prev.findIndex((f) => f.id === id);
      const to = from + direction;
      if (from < 0 || to < 0 || to >= prev.length) return prev;
      const next = [...prev];
      [next[from], next[to]] = [next[to], next[from]];
      return next;
    });
    setDone(null);
  }

  function remove(id: string) {
    setFiles((prev) => prev.filter((f) => f.id !== id));
    setDone(null);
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

  async function handleMerge() {
    if (files.length < 2) return;
    setProcessing(true);
    setError(null);
    setDone(null);
    try {
      // A run is counted when the merge starts (not when files are added), and
      // the free-tier limit is honoured.
      const allowed = await trackStarted({ files: files.length });
      if (!allowed) return;

      const { blob, pageCount } = await mergePdfs(files.map((f) => f.file));
      downloadBlob(blob, "merged.pdf");
      setDone({ files: files.length, pages: pageCount, size: blob.size });
      trackCompleted({ files: files.length, pages: pageCount });
      trackDownload({ files: files.length });
    } catch (e) {
      setError(e instanceof MergeError ? t(`error_${e.code}`, { name: e.fileName }) : t("mergeFailed"));
      trackFailed(e instanceof MergeError ? e.code : "merge");
    } finally {
      setProcessing(false);
    }
  }

  const totalSize = files.reduce((s, f) => s + f.file.size, 0);

  return (
    <div className="space-y-4">
      {limitState && limitState.remaining <= 2 && <UsageLimitBanner remaining={limitState.remaining} limit={limitState.limit} />}

      <FileDropzone accept="application/pdf,.pdf" multiple title={t("dropzoneTitle")} hint={t("dropzoneHint")} onFiles={addFiles} />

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
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">{f.file.name}</p>
                <p className="text-xs text-ink-faint">{formatBytes(f.file.size)}</p>
              </div>
              <div className="flex shrink-0 flex-col">
                <button
                  onClick={() => move(f.id, -1)}
                  disabled={i === 0}
                  aria-label={t("moveUp", { name: f.file.name })}
                  className="rounded p-0.5 text-ink-faint transition-colors hover:text-ink disabled:opacity-30"
                >
                  <ChevronUp className="size-3.5" />
                </button>
                <button
                  onClick={() => move(f.id, 1)}
                  disabled={i === files.length - 1}
                  aria-label={t("moveDown", { name: f.file.name })}
                  className="rounded p-0.5 text-ink-faint transition-colors hover:text-ink disabled:opacity-30"
                >
                  <ChevronDown className="size-3.5" />
                </button>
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
          <span>
            {t("doneMessage")} {t("doneDetail", { files: done.files, pages: done.pages, size: formatBytes(done.size) })}
          </span>
        </div>
      )}

      {files.length >= 2 && (
        <Card className="p-0">
          <Button onClick={handleMerge} disabled={processing} className="m-4 w-auto">
            {processing ? <Loader2 className="size-3.5 animate-spin" /> : <Download className="size-3.5" />}
            {t("mergeButton", { count: files.length })}
          </Button>
        </Card>
      )}

      {files.length === 1 && <p className="text-sm text-ink-muted">{t("needOneMore")}</p>}
    </div>
  );
}

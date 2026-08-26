"use client";

import * as React from "react";
import { AlertCircle, Check, Download, FileText, Loader2, RotateCcw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileDropzone } from "@/components/tools/file-dropzone";
import { UsageLimitBanner } from "@/components/tools/usage-limit-banner";
import { formatBytes } from "@/lib/tools/file-utils";

export interface SinglePdfToolShellProps {
  file: File | null;
  onFile: (file: File) => void;
  onReset: () => void;
  processing: boolean;
  progressLabel?: string | null;
  doneMessage?: string | null;
  error: string | null;
  onSubmit: () => void;
  submitLabel: string;
  submitDisabled?: boolean;
  dropzoneTitle: string;
  dropzoneHint: string;
  newFileLabel: string;
  limitState?: { remaining: number; limit: number } | null;
  children?: React.ReactNode;
}

export function SinglePdfToolShell({
  file,
  onFile,
  onReset,
  processing,
  progressLabel,
  doneMessage,
  error,
  onSubmit,
  submitLabel,
  submitDisabled,
  dropzoneTitle,
  dropzoneHint,
  newFileLabel,
  limitState,
  children,
}: SinglePdfToolShellProps) {
  return (
    <div className="space-y-4">
      {limitState && limitState.remaining <= 2 && <UsageLimitBanner remaining={limitState.remaining} limit={limitState.limit} />}

      {!file ? (
        <FileDropzone accept="application/pdf,.pdf" title={dropzoneTitle} hint={dropzoneHint} onFiles={(files) => onFile(files[0])} />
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

          {children}

          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">
              <AlertCircle className="size-4 shrink-0" />
              {error}
            </div>
          )}

          {processing && progressLabel && <p className="text-xs text-ink-muted">{progressLabel}</p>}

          {doneMessage && !error && (
            <div className="flex items-center gap-2 rounded-xl bg-success/10 px-4 py-3 text-sm font-medium text-success">
              <Check className="size-4 shrink-0" />
              {doneMessage}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <Button onClick={onSubmit} disabled={processing || submitDisabled}>
              {processing ? <Loader2 className="size-3.5 animate-spin" /> : <Download className="size-3.5" />}
              {submitLabel}
            </Button>
            <Button variant="ghost" onClick={onReset}>
              <RotateCcw className="size-3.5" />
              {newFileLabel}
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}

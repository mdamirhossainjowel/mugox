"use client";

import * as React from "react";
import { Copy, Check, Download, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/lib/tools/file-utils";

export function TextResultActions({
  text,
  filename,
  mimeType = "text/plain",
  onClear,
  onCopy,
  onDownload,
  copyLabel,
  copiedLabel,
  downloadLabel,
  clearLabel,
}: {
  text: string;
  filename?: string;
  /** MIME type of the downloaded file; plain text unless the tool says otherwise. */
  mimeType?: string;
  onClear?: () => void;
  onCopy?: () => void;
  onDownload?: () => void;
  copyLabel: string;
  copiedLabel: string;
  downloadLabel?: string;
  clearLabel?: string;
}) {
  const [copied, setCopied] = React.useState(false);

  async function handleCopy() {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onCopy?.();
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard permission denied — silently ignore, user can select-copy manually */
    }
  }

  function handleDownload() {
    if (!text || !filename) return;
    downloadBlob(new Blob([text], { type: mimeType }), filename);
    onDownload?.();
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline" size="sm" onClick={handleCopy} disabled={!text}>
        {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
        {copied ? copiedLabel : copyLabel}
      </Button>
      {filename && downloadLabel && (
        <Button variant="outline" size="sm" onClick={handleDownload} disabled={!text}>
          <Download className="size-3.5" />
          {downloadLabel}
        </Button>
      )}
      {onClear && clearLabel && (
        <Button variant="ghost" size="sm" onClick={onClear} disabled={!text}>
          <Trash2 className="size-3.5" />
          {clearLabel}
        </Button>
      )}
    </div>
  );
}

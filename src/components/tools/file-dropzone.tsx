"use client";

import * as React from "react";
import { UploadCloud } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function FileDropzone({
  accept,
  multiple = false,
  title,
  hint,
  onFiles,
  className,
}: {
  /** Comma-separated MIME types / extensions, e.g. "image/*,.heic" */
  accept: string;
  multiple?: boolean;
  title: string;
  hint: string;
  onFiles: (files: File[]) => void;
  className?: string;
}) {
  const [dragActive, setDragActive] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  function handleFiles(list: FileList | null) {
    if (!list || list.length === 0) return;
    onFiles(Array.from(list));
  }

  return (
    <Card
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center border-dashed px-6 py-16 text-center transition-colors",
        dragActive && "border-accent",
        className,
      )}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={() => setDragActive(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragActive(false);
        handleFiles(e.dataTransfer.files);
      }}
    >
      <UploadCloud className="size-8 text-ink-faint" />
      <p className="mt-4 font-medium text-ink">{title}</p>
      <p className="mt-1 text-sm text-ink-muted">{hint}</p>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        // See image-compressor-tool.tsx for why stopPropagation is required
        // here: input.click() bubbles a click back up to the Card's own
        // onClick, re-triggering inputRef.current?.click() a second time.
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = ""; // allow re-selecting the same file
        }}
      />
    </Card>
  );
}

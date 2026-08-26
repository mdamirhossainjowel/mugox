"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { AlertCircle, Check, Download, FileText, Loader2, RotateCcw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FileDropzone } from "@/components/tools/file-dropzone";
import { formatBytes, downloadBlob, stripExtension } from "@/lib/tools/file-utils";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { parseWordFile, type ParsedBlock } from "./parser";
import { buildFormattedWord } from "./formatter";
import { defaultFormatOptions, FONT_OPTIONS, type FormatOptions, type Alignment } from "./types";

const TOOL_SLUG = "word-formatter";
const ALIGNMENTS: Alignment[] = ["left", "center", "right", "justify"];

export default function WordFormatterTool() {
  const t = useTranslations("tools.word_formatter");
  const { trackStarted, trackCompleted, trackFailed, trackDownload } = useToolTracking(TOOL_SLUG);

  const [file, setFile] = React.useState<File | null>(null);
  const [blocks, setBlocks] = React.useState<ParsedBlock[] | null>(null);
  const [options, setOptions] = React.useState<FormatOptions>(() => defaultFormatOptions());
  const [processing, setProcessing] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  function update<K extends keyof FormatOptions>(key: K, value: FormatOptions[K]) {
    setOptions((prev) => ({ ...prev, [key]: value }));
  }

  async function handleFiles(files: File[]) {
    const f = files[0];
    if (!f.name.toLowerCase().endsWith(".docx")) {
      setError(t("invalidFile"));
      return;
    }
    setError(null);
    setDone(false);
    setFile(f);
    setBlocks(null);
    try {
      const parsed = await parseWordFile(await f.arrayBuffer());
      if (parsed.length === 0) throw new Error("empty");
      setBlocks(parsed);
    } catch {
      setError(t("readFailed"));
      setFile(null);
    }
  }

  async function handleFormat() {
    if (!file || !blocks) return;
    const allowed = await trackStarted();
    if (!allowed) return;
    setProcessing(true);
    setError(null);
    setDone(false);
    try {
      const blob = await buildFormattedWord(blocks, options);
      downloadBlob(blob, `${stripExtension(file.name)}-formatted.docx`);
      setDone(true);
      trackCompleted();
      trackDownload();
    } catch {
      setError(t("formatFailed"));
      trackFailed("format");
    } finally {
      setProcessing(false);
    }
  }

  function reset() {
    setFile(null);
    setBlocks(null);
    setOptions(defaultFormatOptions());
    setDone(false);
    setError(null);
  }

  return (
    <div className="space-y-4">
      {!file ? (
        <FileDropzone
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          title={t("dropzoneTitle")}
          hint={t("dropzoneHint")}
          onFiles={handleFiles}
        />
      ) : (
        <Card className="space-y-5 p-6">
          <div className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent/10">
              <FileText className="size-5 text-accent" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">{file.name}</p>
              <p className="text-xs text-ink-muted">{formatBytes(file.size)}</p>
            </div>
          </div>

          {blocks && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("fontFamily")}</Label>
                  <select
                    value={options.fontFamily}
                    onChange={(e) => update("fontFamily", e.target.value)}
                    className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-ink"
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("bodySize")}</Label>
                  <Input type="number" min={8} max={24} value={options.bodySize} onChange={(e) => update("bodySize", Number(e.target.value))} />
                </div>
              </div>

              <div>
                <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("alignment")}</Label>
                <div className="flex gap-2">
                  {ALIGNMENTS.map((a) => (
                    <button
                      key={a}
                      onClick={() => update("alignment", a)}
                      className={`flex-1 rounded-lg border px-2 py-1.5 text-xs font-medium capitalize transition-colors ${
                        options.alignment === a ? "border-accent bg-accent/10 text-accent" : "border-border text-ink-muted"
                      }`}
                    >
                      {t(`alignments.${a}`)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("heading1Size")}</Label>
                  <Input type="number" min={10} max={48} value={options.heading1} onChange={(e) => update("heading1", Number(e.target.value))} />
                </div>
                <div>
                  <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("heading2Size")}</Label>
                  <Input type="number" min={10} max={40} value={options.heading2} onChange={(e) => update("heading2", Number(e.target.value))} />
                </div>
                <div>
                  <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("heading3Size")}</Label>
                  <Input type="number" min={8} max={32} value={options.heading3} onChange={(e) => update("heading3", Number(e.target.value))} />
                </div>
              </div>

              <div>
                <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("lineSpacing")}</Label>
                <Input
                  type="number"
                  min={1}
                  max={3}
                  step={0.05}
                  value={options.lineSpacing}
                  onChange={(e) => update("lineSpacing", Number(e.target.value))}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("headerText")}</Label>
                  <Input value={options.header} onChange={(e) => update("header", e.target.value)} placeholder={t("optional")} />
                </div>
                <div>
                  <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("footerText")}</Label>
                  <Input value={options.footer} onChange={(e) => update("footer", e.target.value)} placeholder={t("optional")} />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <label className="flex items-center gap-2 text-sm text-ink-muted">
                  <input type="checkbox" checked={options.boldHeading} onChange={(e) => update("boldHeading", e.target.checked)} className="accent-accent" />
                  {t("boldHeadings")}
                </label>
                <label className="flex items-center gap-2 text-sm text-ink-muted">
                  <input type="checkbox" checked={options.pageNumber} onChange={(e) => update("pageNumber", e.target.checked)} className="accent-accent" />
                  {t("showPageNumbers")}
                </label>
              </div>
            </div>
          )}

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
            <Button onClick={handleFormat} disabled={processing || !blocks}>
              {processing ? <Loader2 className="size-3.5 animate-spin" /> : <Download className="size-3.5" />}
              {t("formatButton")}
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

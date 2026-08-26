"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { StatGrid } from "@/components/tools/stat-grid";
import { TextResultActions } from "@/components/tools/text-result-actions";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { dedupeLines, type DedupeOptions } from "./dedupe";

const TOOL_SLUG = "remove-duplicate-lines";

export default function RemoveDuplicateLinesTool() {
  const t = useTranslations("tools.remove_duplicate_lines");
  const tCommon = useTranslations("tools.common");
  const { trackStarted, trackCopy, trackDownload } = useToolTracking(TOOL_SLUG);

  const [text, setText] = React.useState("");
  const [opts, setOpts] = React.useState<DedupeOptions>({ caseSensitive: true, trimWhitespace: true, removeEmpty: false });
  const startedRef = React.useRef(false);

  const { output, removed, total, unique } = React.useMemo(() => dedupeLines(text, opts), [text, opts]);

  function toggle(key: keyof DedupeOptions) {
    setOpts((o) => ({ ...o, [key]: !o[key] }));
  }

  function handleChange(value: string) {
    setText(value);
    if (value.length > 0 && !startedRef.current) {
      startedRef.current = true;
      void trackStarted();
    }
    if (value.length === 0) startedRef.current = false;
  }

  const toggles: { key: keyof DedupeOptions; label: string }[] = [
    { key: "caseSensitive", label: t("caseSensitive") },
    { key: "trimWhitespace", label: t("trimWhitespace") },
    { key: "removeEmpty", label: t("removeEmpty") },
  ];

  return (
    <Card className="space-y-4 p-6">
      <Textarea
        placeholder={t("placeholder")}
        value={text}
        onChange={(e) => handleChange(e.target.value)}
        className="min-h-[180px] font-mono text-sm"
      />

      <div className="flex flex-wrap gap-2">
        {toggles.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => toggle(key)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
              opts[key] ? "border-accent bg-accent/10 text-accent" : "border-border text-ink-muted hover:border-border-strong",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {text && (
        <>
          <StatGrid
            items={[
              { label: t("totalLines"), value: total },
              { label: t("uniqueLines"), value: unique, tone: "success" },
              { label: t("removedLines"), value: removed, tone: "danger" },
            ]}
          />
          <Textarea value={output} readOnly className="min-h-[180px] font-mono text-sm" aria-label={t("resultLabel")} />
          <TextResultActions
            text={output}
            filename="unique-lines.txt"
            onClear={() => handleChange("")}
            onCopy={trackCopy}
            onDownload={() => trackDownload()}
            copyLabel={tCommon("copyResult")}
            copiedLabel={tCommon("copied")}
            downloadLabel={tCommon("downloadTxt")}
            clearLabel={tCommon("clear")}
          />
        </>
      )}
    </Card>
  );
}

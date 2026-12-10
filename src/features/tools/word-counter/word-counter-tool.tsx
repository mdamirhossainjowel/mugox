"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { StatGrid } from "@/components/tools/stat-grid";
import { TextResultActions } from "@/components/tools/text-result-actions";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { cn } from "@/lib/utils";
import { analyzeText } from "./analyze";

const TOOL_SLUG = "word-counter";

interface LimitBarProps {
  label: string;
  used: number;
  max: number;
  overLabel: (count: number) => string;
  leftLabel: (count: number) => string;
}

/** One "how close am I to the limit" row: label, used / max, a bar, and what is left or over. */
function LimitBar({ label, used, max, overLabel, leftLabel }: LimitBarProps) {
  const over = used > max;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="text-ink">{label}</span>
        <span className={cn("tabular-nums", over ? "font-medium text-danger" : "text-ink-muted")}>
          {used.toLocaleString()} / {max.toLocaleString()} · {over ? overLabel(used - max) : leftLabel(max - used)}
        </span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-raised" aria-hidden="true">
        <div
          className={cn("h-full rounded-full transition-[width]", over ? "bg-danger" : "bg-accent")}
          style={{ width: `${Math.min(100, (used / max) * 100)}%` }}
        />
      </div>
    </div>
  );
}

export default function WordCounterTool() {
  const t = useTranslations("tools.word_counter");
  const tCommon = useTranslations("tools.common");
  const { trackStarted, trackCopy } = useToolTracking(TOOL_SLUG);

  const [text, setText] = React.useState("");
  const startedRef = React.useRef(false);

  // Counting a very long document takes a moment; deferring keeps typing and pasting smooth.
  const deferredText = React.useDeferredValue(text);
  const stats = React.useMemo(() => analyzeText(deferredText), [deferredText]);

  function handleChange(value: string) {
    setText(value);
    if (value.length > 0 && !startedRef.current) {
      startedRef.current = true;
      void trackStarted();
    }
    if (value.length === 0) startedRef.current = false;
  }

  /** "45 sec" under a minute, otherwise whole minutes; nothing typed shows "0 min", not "1 min". */
  function formatDuration(seconds: number): string {
    if (seconds <= 0) return `0 ${t("min")}`;
    if (seconds < 60) return `${seconds} ${t("sec")}`;
    return `${Math.round(seconds / 60)} ${t("min")}`;
  }

  const mainStats = [
    { label: t("words"), value: stats.words },
    { label: t("characters"), value: stats.chars },
    { label: t("noSpaces"), value: stats.charsNoSpaces },
    { label: t("sentences"), value: stats.sentences },
  ];
  const timeStats = [
    { label: t("paragraphs"), value: stats.paragraphs },
    { label: t("readTime"), value: formatDuration(stats.readingSeconds) },
    { label: t("speakTime"), value: formatDuration(stats.speakingSeconds) },
  ];

  const overLabel = (count: number) => t("limitOver", { count });
  const leftLabel = (count: number) => t("limitLeft", { count });

  return (
    <Card className="space-y-4 p-6">
      <Textarea
        placeholder={t("placeholder")}
        value={text}
        onChange={(e) => handleChange(e.target.value)}
        className="min-h-[220px] text-sm"
        aria-label={t("placeholder")}
      />
      <StatGrid items={mainStats} />
      <StatGrid items={timeStats} />

      {text.trim() && (
        <div className="space-y-3 rounded-xl border border-border bg-surface p-4">
          <p className="text-sm font-medium text-ink">{t("limitsTitle")}</p>
          <LimitBar label={t("limitTitle")} used={stats.chars} max={60} overLabel={overLabel} leftLabel={leftLabel} />
          <LimitBar label={t("limitMeta")} used={stats.chars} max={160} overLabel={overLabel} leftLabel={leftLabel} />
          <LimitBar label="X" used={stats.xLength} max={280} overLabel={overLabel} leftLabel={leftLabel} />
          <LimitBar label="Instagram" used={stats.chars} max={2200} overLabel={overLabel} leftLabel={leftLabel} />
        </div>
      )}

      {text && (
        <TextResultActions
          text={text}
          onClear={() => handleChange("")}
          onCopy={trackCopy}
          copyLabel={tCommon("copyText")}
          copiedLabel={tCommon("copied")}
          clearLabel={tCommon("clear")}
        />
      )}
    </Card>
  );
}

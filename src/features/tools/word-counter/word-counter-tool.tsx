"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { StatGrid } from "@/components/tools/stat-grid";
import { TextResultActions } from "@/components/tools/text-result-actions";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { analyzeText } from "./analyze";

const TOOL_SLUG = "word-counter";

export default function WordCounterTool() {
  const t = useTranslations("tools.word_counter");
  const tCommon = useTranslations("tools.common");
  const { trackStarted, trackCopy } = useToolTracking(TOOL_SLUG);

  const [text, setText] = React.useState("");
  const startedRef = React.useRef(false);
  const stats = React.useMemo(() => analyzeText(text), [text]);

  function handleChange(value: string) {
    setText(value);
    if (value.length > 0 && !startedRef.current) {
      startedRef.current = true;
      void trackStarted();
    }
    if (value.length === 0) startedRef.current = false;
  }

  const statItems = [
    { label: t("words"), value: stats.words },
    { label: t("characters"), value: stats.chars },
    { label: t("noSpaces"), value: stats.charsNoSpaces },
    { label: t("sentences"), value: stats.sentences },
    { label: t("paragraphs"), value: stats.paragraphs },
    { label: t("readTime"), value: `${stats.readingTimeMinutes} ${t("min")}` },
  ];

  return (
    <Card className="space-y-4 p-6">
      <Textarea
        placeholder={t("placeholder")}
        value={text}
        onChange={(e) => handleChange(e.target.value)}
        className="min-h-[220px] text-sm"
        aria-label={t("placeholder")}
      />
      <StatGrid items={statItems} />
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

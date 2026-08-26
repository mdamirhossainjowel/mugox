"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { TextResultActions } from "@/components/tools/text-result-actions";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { CASE_KINDS, convertCase, type CaseKind } from "./convert";

const TOOL_SLUG = "case-converter";

export default function CaseConverterTool() {
  const t = useTranslations("tools.case_converter");
  const tCommon = useTranslations("tools.common");
  const { trackStarted, trackCopy } = useToolTracking(TOOL_SLUG);

  const [input, setInput] = React.useState("");
  const [output, setOutput] = React.useState("");
  const [active, setActive] = React.useState<CaseKind | null>(null);

  function handleConvert(kind: CaseKind) {
    setActive(kind);
    setOutput(convertCase(input, kind));
    void trackStarted({ kind });
  }

  return (
    <Card className="space-y-4 p-6">
      <div>
        <label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("inputLabel")}</label>
        <Textarea
          placeholder={t("placeholder")}
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setOutput("");
            setActive(null);
          }}
          className="min-h-[140px] text-sm"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {CASE_KINDS.map((kind) => (
          <button
            key={kind}
            onClick={() => handleConvert(kind)}
            disabled={!input}
            className={cn(
              "rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
              active === kind ? "border-accent bg-accent/10 text-accent" : "border-border text-ink-muted hover:border-border-strong",
            )}
          >
            {t(`kinds.${kind}`)}
          </button>
        ))}
      </div>

      {output && (
        <div className="space-y-2">
          <label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("resultLabel")}</label>
          <Textarea value={output} readOnly className="min-h-[140px] font-mono text-sm" aria-label={t("resultLabel")} />
          <TextResultActions
            text={output}
            onCopy={trackCopy}
            copyLabel={tCommon("copyResult")}
            copiedLabel={tCommon("copied")}
          />
        </div>
      )}
    </Card>
  );
}

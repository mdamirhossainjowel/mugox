"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Maximize2, Minimize2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { TextResultActions } from "@/components/tools/text-result-actions";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { prettifyJson, minifyJson } from "./format";

const TOOL_SLUG = "json-formatter";

export default function JsonFormatterTool() {
  const t = useTranslations("tools.json_formatter");
  const tCommon = useTranslations("tools.common");
  const { trackStarted, trackCopy, trackFailed } = useToolTracking(TOOL_SLUG);

  const [input, setInput] = React.useState("");
  const [output, setOutput] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  function run(kind: "prettify" | "minify") {
    void trackStarted({ kind });
    try {
      setOutput(kind === "prettify" ? prettifyJson(input) : minifyJson(input));
      setError(null);
    } catch (e) {
      setError((e as Error).message);
      setOutput("");
      trackFailed("parse");
    }
  }

  function reset() {
    setInput("");
    setOutput("");
    setError(null);
  }

  return (
    <Card className="space-y-4 p-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="block text-xs font-medium text-ink-muted">{t("inputLabel")}</label>
          <Textarea
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setError(null);
            }}
            className={cn("min-h-[280px] resize-none font-mono text-sm leading-relaxed", error && "border-danger")}
            placeholder={t("inputPlaceholder")}
            spellCheck={false}
          />
          {error && <p className="font-mono text-xs text-danger">{error}</p>}
        </div>
        <div className="space-y-2">
          <label className="block text-xs font-medium text-ink-muted">{t("outputLabel")}</label>
          <Textarea
            value={output}
            readOnly
            className="min-h-[280px] resize-none bg-surface-raised font-mono text-sm leading-relaxed"
            placeholder={t("outputPlaceholder")}
            spellCheck={false}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={() => run("prettify")} disabled={!input}>
          <Maximize2 className="size-3.5" />
          {t("prettify")}
        </Button>
        <Button variant="outline" onClick={() => run("minify")} disabled={!input}>
          <Minimize2 className="size-3.5" />
          {t("minify")}
        </Button>
        {output && (
          <TextResultActions
            text={output}
            onCopy={trackCopy}
            copyLabel={tCommon("copyResult")}
            copiedLabel={tCommon("copied")}
          />
        )}
        <Button variant="ghost" onClick={reset} disabled={!input && !output}>
          <RotateCcw className="size-3.5" />
          {tCommon("clear")}
        </Button>
      </div>
    </Card>
  );
}

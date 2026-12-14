"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { CheckCircle2, Maximize2, Minimize2, RotateCcw, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { formatBytes } from "@/lib/tools/file-utils";
import { TextResultActions } from "@/components/tools/text-result-actions";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { formatJson, parseJson, type ParseResult } from "./format";

const TOOL_SLUG = "json-formatter";

/** Above this size the input is only checked when a button is pressed, so typing and pasting stay smooth. */
const LIVE_CHECK_LIMIT = 300_000;

type IndentChoice = "2" | "4" | "tab";
const INDENTS: Record<IndentChoice, string> = { "2": "  ", "4": "    ", tab: "\t" };

const byteLength = (text: string) => new TextEncoder().encode(text).length;

export default function JsonFormatterTool() {
  const t = useTranslations("tools.json_formatter");
  const tCommon = useTranslations("tools.common");
  const { trackStarted, trackCopy, trackFailed } = useToolTracking(TOOL_SLUG);

  const [input, setInput] = React.useState("");
  const [output, setOutput] = React.useState("");
  const [lastKind, setLastKind] = React.useState<"prettify" | "minify">("prettify");
  const [indent, setIndent] = React.useState<IndentChoice>("2");
  const [sortKeys, setSortKeys] = React.useState(false);
  /** Result of an explicit button press on input too large for live checking. */
  const [manual, setManual] = React.useState<ParseResult | null>(null);
  const inputRef = React.useRef<HTMLTextAreaElement>(null);

  const deferredInput = React.useDeferredValue(input);
  const live = React.useMemo<ParseResult | null>(() => {
    if (!deferredInput.trim() || deferredInput.length > LIVE_CHECK_LIMIT) return null;
    return parseJson(deferredInput);
  }, [deferredInput]);

  const check = input.length > LIVE_CHECK_LIMIT ? manual : live;
  const error = check && !check.ok ? check.error : null;

  function run(kind: "prettify" | "minify") {
    void trackStarted({ kind });
    // Reuse the live check only if it is for exactly what is in the box right now.
    const result = live && deferredInput === input ? live : parseJson(input);
    setManual(result);
    if (!result.ok) {
      setOutput("");
      trackFailed(result.error.code);
      // Put the cursor on the problem so it can be fixed straight away.
      const el = inputRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(result.error.index, Math.min(input.length, result.error.index + 1));
      }
      return;
    }
    setLastKind(kind);
    setOutput(formatJson(result.root, { indent: kind === "prettify" ? INDENTS[indent] : null, sortKeys }));
  }

  function reset() {
    setInput("");
    setOutput("");
    setManual(null);
  }

  const status = (() => {
    if (!check) return null;
    if (check.ok) {
      return (
        <p className="flex items-center gap-1.5 text-xs text-success" role="status">
          <CheckCircle2 className="size-3.5 shrink-0" />
          {t("valid")}
        </p>
      );
    }
    const { error: e } = check;
    return (
      <div className="space-y-1.5" role="alert">
        <p className="flex items-start gap-1.5 text-xs text-danger">
          <XCircle className="mt-0.5 size-3.5 shrink-0" />
          <span>{t(`errors.${e.code}`, e.params)}</span>
        </p>
        {e.snippet && (
          <pre dir="ltr" className="overflow-x-auto rounded-md bg-surface-raised px-3 py-2 font-mono text-xs leading-relaxed text-ink-muted">
            {e.snippet.text}
            {"\n"}
            <span className="text-danger">{" ".repeat(e.snippet.caret)}^</span>
          </pre>
        )}
      </div>
    );
  })();

  return (
    <Card className="space-y-4 p-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="block text-xs font-medium text-ink-muted">{t("inputLabel")}</label>
          <Textarea
            ref={inputRef}
            value={input}
            dir="ltr"
            onChange={(e) => {
              setInput(e.target.value);
              setManual(null);
            }}
            className={cn("min-h-[280px] resize-none font-mono text-sm leading-relaxed", error && "border-danger")}
            placeholder={t("inputPlaceholder")}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
          />
          {status}
        </div>
        <div className="space-y-2">
          <label className="block text-xs font-medium text-ink-muted">{t("outputLabel")}</label>
          <Textarea
            value={output}
            dir="ltr"
            readOnly
            className="min-h-[280px] resize-none bg-surface-raised font-mono text-sm leading-relaxed"
            placeholder={t("outputPlaceholder")}
            spellCheck={false}
          />
          {output && (
            <p className="text-xs text-ink-muted">{t("sizeChange", { before: formatBytes(byteLength(input)), after: formatBytes(byteLength(output)) })}</p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <label className="flex items-center gap-2 text-sm text-ink-muted">
          {t("indentLabel")}
          <select
            value={indent}
            onChange={(e) => setIndent(e.target.value as IndentChoice)}
            className="h-9 rounded-lg border border-border bg-surface px-2.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <option value="2">{t("indent2")}</option>
            <option value="4">{t("indent4")}</option>
            <option value="tab">{t("indentTab")}</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm text-ink-muted">
          <input type="checkbox" checked={sortKeys} onChange={(e) => setSortKeys(e.target.checked)} className="size-4 accent-[var(--color-accent)]" />
          {t("sortKeys")}
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={() => run("prettify")} disabled={!input.trim()}>
          <Maximize2 className="size-3.5" />
          {t("prettify")}
        </Button>
        <Button variant="outline" onClick={() => run("minify")} disabled={!input.trim()}>
          <Minimize2 className="size-3.5" />
          {t("minify")}
        </Button>
        {output && (
          <TextResultActions
            text={output}
            filename={lastKind === "prettify" ? "formatted.json" : "minified.json"}
            mimeType="application/json"
            onCopy={trackCopy}
            copyLabel={tCommon("copyResult")}
            copiedLabel={tCommon("copied")}
            downloadLabel={tCommon("downloadResult")}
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

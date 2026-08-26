"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowDownUp } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { TextResultActions } from "@/components/tools/text-result-actions";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { encodeBase64, decodeBase64, Base64Error } from "./base64";

const TOOL_SLUG = "base64-encoder";
type Mode = "encode" | "decode";

export default function Base64EncoderTool() {
  const t = useTranslations("tools.base64_encoder");
  const tCommon = useTranslations("tools.common");
  const { trackStarted, trackCopy, trackFailed } = useToolTracking(TOOL_SLUG);

  const [mode, setMode] = React.useState<Mode>("encode");
  const [input, setInput] = React.useState("");
  const [output, setOutput] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  function process() {
    setError(null);
    void trackStarted({ mode });
    try {
      setOutput(mode === "encode" ? encodeBase64(input) : decodeBase64(input));
    } catch (e) {
      const message = e instanceof Base64Error ? (mode === "decode" ? t("invalidBase64") : t("encodingFailed")) : t("encodingFailed");
      setError(message);
      setOutput("");
      trackFailed("process");
    }
  }

  function swap() {
    setMode(mode === "encode" ? "decode" : "encode");
    setInput(output);
    setOutput("");
    setError(null);
  }

  return (
    <Card className="space-y-4 p-6">
      <div className="flex items-center gap-2">
        {(["encode", "decode"] as const).map((m) => (
          <Button
            key={m}
            variant={mode === m ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setMode(m);
              setOutput("");
              setError(null);
            }}
          >
            {m === "encode" ? t("encodeMode") : t("decodeMode")}
          </Button>
        ))}
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-ink-muted">
          {mode === "encode" ? t("textToEncode") : t("base64ToDecode")}
        </label>
        <Textarea
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setError(null);
          }}
          className={cn("min-h-[140px] font-mono text-sm", error && "border-danger")}
          placeholder={mode === "encode" ? t("encodePlaceholder") : t("decodePlaceholder")}
        />
        {error && <p className="mt-2 text-xs text-danger">{error}</p>}
      </div>

      <div className="flex gap-2">
        <Button onClick={process} disabled={!input}>
          {mode === "encode" ? t("encodeMode") : t("decodeMode")}
        </Button>
        <Button variant="outline" onClick={swap} disabled={!output}>
          <ArrowDownUp className="size-3.5" />
          {t("swap")}
        </Button>
      </div>

      {output && (
        <div className="space-y-2">
          <label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("resultLabel")}</label>
          <Textarea value={output} readOnly className="min-h-[120px] bg-surface-raised font-mono text-sm" />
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

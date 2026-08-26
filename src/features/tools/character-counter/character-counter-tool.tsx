"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { StatGrid } from "@/components/tools/stat-grid";
import { useToolTracking } from "@/features/tools/use-tool-tracking";

const TOOL_SLUG = "character-counter";

export default function CharacterCounterTool() {
  const t = useTranslations("tools.character_counter");
  const { trackStarted } = useToolTracking(TOOL_SLUG);
  const [text, setText] = React.useState("");
  const startedRef = React.useRef(false);

  function handleChange(value: string) {
    setText(value);
    if (value.length > 0 && !startedRef.current) {
      startedRef.current = true;
      void trackStarted();
    }
    if (value.length === 0) startedRef.current = false;
  }

  const chars = text.length;
  const noSpaces = text.replace(/\s/g, "").length;
  const lines = text === "" ? 0 : text.split("\n").length;
  const words = text.trim() === "" ? 0 : text.trim().split(/\s+/).length;

  return (
    <Card className="space-y-4 p-6">
      <Textarea
        placeholder={t("placeholder")}
        value={text}
        onChange={(e) => handleChange(e.target.value)}
        className="min-h-[200px] text-sm"
        aria-label={t("placeholder")}
      />
      <StatGrid
        items={[
          { label: t("characters"), value: chars },
          { label: t("noSpaces"), value: noSpaces },
          { label: t("words"), value: words },
          { label: t("lines"), value: lines },
        ]}
      />
    </Card>
  );
}

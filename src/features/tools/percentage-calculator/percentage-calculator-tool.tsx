"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { percentOf, whatPercent, percentChange } from "./percentage";

const TOOL_SLUG = "percentage-calculator";

function ResultBox({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-xl border border-accent/30 bg-accent/10 px-4 py-3">
      <p className="text-xl font-bold tabular-nums text-accent">{value % 1 === 0 ? value : value.toFixed(4)}</p>
      <p className="text-xs text-accent/80">{label}</p>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3 rounded-xl border border-border p-4">
      <p className="text-sm font-semibold text-ink">{title}</p>
      {children}
    </div>
  );
}

export default function PercentageCalculatorTool() {
  const t = useTranslations("tools.percentage_calculator");
  const { trackStarted } = useToolTracking(TOOL_SLUG);

  const [v1a, setV1a] = React.useState("");
  const [v1b, setV1b] = React.useState("");
  const [v2a, setV2a] = React.useState("");
  const [v2b, setV2b] = React.useState("");
  const [v3a, setV3a] = React.useState("");
  const [v3b, setV3b] = React.useState("");

  const r1 = v1a && v1b ? percentOf(+v1a, +v1b) : null;
  const r2 = v2a && v2b ? whatPercent(+v2a, +v2b) : null;
  const r3 = v3a && v3b ? percentChange(+v3a, +v3b) : null;

  React.useEffect(() => {
    if (r1 !== null) void trackStarted({ mode: "percent_of" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [r1 !== null]);

  return (
    <Card className="space-y-4 p-6">
      <Section title={t("section1Title")}>
        <div className="flex flex-wrap items-center gap-2">
          <Input
            type="number"
            value={v1a}
            onChange={(e) => setV1a(e.target.value)}
            placeholder={t("percentX")}
            className="w-28"
            aria-label={t("percentX")}
          />
          <span className="text-sm text-ink-faint">{t("of")}</span>
          <Input
            type="number"
            value={v1b}
            onChange={(e) => setV1b(e.target.value)}
            placeholder={t("numberY")}
            className="w-28"
            aria-label={t("numberY")}
          />
        </div>
        {r1 !== null && <ResultBox value={r1} label={`${v1a}% ${t("of")} ${v1b}`} />}
      </Section>

      <Section title={t("section2Title")}>
        <div className="flex flex-wrap items-center gap-2">
          <Input
            type="number"
            value={v2a}
            onChange={(e) => setV2a(e.target.value)}
            placeholder={t("partX")}
            className="w-28"
            aria-label={t("partX")}
          />
          <span className="text-sm text-ink-faint">{t("isWhatPercentOf")}</span>
          <Input
            type="number"
            value={v2b}
            onChange={(e) => setV2b(e.target.value)}
            placeholder={t("totalY")}
            className="w-28"
            aria-label={t("totalY")}
          />
        </div>
        {r2 !== null && <ResultBox value={r2} label="%" />}
      </Section>

      <Section title={t("section3Title")}>
        <div className="flex flex-wrap items-center gap-2">
          <Input
            type="number"
            value={v3a}
            onChange={(e) => setV3a(e.target.value)}
            placeholder={t("fromA")}
            className="w-28"
            aria-label={t("fromA")}
          />
          <span className="text-sm text-ink-faint">{t("to")}</span>
          <Input
            type="number"
            value={v3b}
            onChange={(e) => setV3b(e.target.value)}
            placeholder={t("toB")}
            className="w-28"
            aria-label={t("toB")}
          />
        </div>
        {r3 !== null && (
          <div className="rounded-xl border border-accent/30 bg-accent/10 px-4 py-3">
            <p className="text-xl font-bold tabular-nums text-accent">
              {r3 >= 0 ? "+" : ""}
              {r3.toFixed(2)}%
            </p>
            <p className="text-xs text-accent/80">{r3 >= 0 ? t("increase") : t("decrease")}</p>
          </div>
        )}
      </Section>
    </Card>
  );
}

"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { NumberField } from "@/components/tools/calculator-fields";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { calculateBmi, bmiCategory, type BmiUnit, type BmiCategory } from "./bmi";

const TOOL_SLUG = "bmi-calculator";
const CATEGORY_TONE: Record<BmiCategory, string> = {
  underweight: "text-blue-500",
  normal: "text-success",
  overweight: "text-warning",
  obese: "text-danger",
};

export default function BmiCalculatorTool() {
  const t = useTranslations("tools.bmi_calculator");
  const { trackStarted } = useToolTracking(TOOL_SLUG);

  const [unit, setUnit] = React.useState<BmiUnit>("metric");
  const [weight, setWeight] = React.useState("");
  const [height, setHeight] = React.useState("");
  const [bmi, setBmi] = React.useState<number | null>(null);

  function calculate() {
    const w = parseFloat(weight);
    const h = parseFloat(height);
    if (!w || !h) return;
    setBmi(calculateBmi(unit, w, h));
    void trackStarted({ unit });
  }

  const category = bmi !== null ? bmiCategory(bmi) : null;
  const ranges: { key: BmiCategory; range: string }[] = [
    { key: "underweight", range: "< 18.5" },
    { key: "normal", range: "18.5 – 24.9" },
    { key: "overweight", range: "25 – 29.9" },
    { key: "obese", range: "≥ 30" },
  ];

  return (
    <Card className="space-y-4 p-6">
      <div className="flex gap-2">
        {(["metric", "imperial"] as const).map((u) => (
          <Button
            key={u}
            variant={unit === u ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setUnit(u);
              setBmi(null);
              setWeight("");
              setHeight("");
            }}
          >
            {u === "metric" ? t("metric") : t("imperial")}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <NumberField
          id="weight"
          label={unit === "metric" ? t("weightKg") : t("weightLbs")}
          value={weight}
          onChange={(v) => {
            setWeight(v);
            setBmi(null);
          }}
          placeholder={unit === "metric" ? "70" : "154"}
        />
        <NumberField
          id="height"
          label={unit === "metric" ? t("heightCm") : t("heightIn")}
          value={height}
          onChange={(v) => {
            setHeight(v);
            setBmi(null);
          }}
          placeholder={unit === "metric" ? "175" : "69"}
        />
      </div>

      <Button onClick={calculate} disabled={!weight || !height}>
        {t("calculate")}
      </Button>

      {bmi !== null && category && (
        <div className="space-y-3">
          <div className="rounded-xl border border-accent/30 bg-accent/10 p-4 text-center">
            <p className="text-4xl font-bold leading-none tabular-nums text-accent">{bmi}</p>
            <p className={cn("mt-1 text-sm font-semibold", CATEGORY_TONE[category])}>{t(`categories.${category}`)}</p>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {ranges.map(({ key, range }) => (
              <div
                key={key}
                className={cn(
                  "rounded-lg border p-2 text-center transition-colors",
                  key === category ? "border-accent bg-accent/10" : "border-border bg-surface",
                )}
              >
                <p className="text-[10px] font-semibold text-ink-muted">{range}</p>
                <p className="text-[11px] text-ink-faint">{t(`categories.${key}`)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}

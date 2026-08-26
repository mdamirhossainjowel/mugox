"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { CalendarDays } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatGrid } from "@/components/tools/stat-grid";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { calcAge, type AgeResult } from "./age";

const TOOL_SLUG = "age-calculator";

export default function AgeCalculatorTool() {
  const t = useTranslations("tools.age_calculator");
  const { trackStarted } = useToolTracking(TOOL_SLUG);

  const today = new Date().toISOString().split("T")[0];
  const [dob, setDob] = React.useState("");
  const [at, setAt] = React.useState(today);
  const [result, setResult] = React.useState<AgeResult | null>(null);
  const [error, setError] = React.useState(false);

  function calculate() {
    if (!dob) return;
    const d = new Date(dob);
    const a = new Date(at);
    if (isNaN(d.getTime()) || isNaN(a.getTime()) || d > a) {
      setError(true);
      setResult(null);
      return;
    }
    setError(false);
    setResult(calcAge(d, a));
    void trackStarted();
  }

  return (
    <Card className="space-y-4 p-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="dob" className="mb-1.5 block text-xs font-medium text-ink-muted">
            {t("dobLabel")}
          </Label>
          <Input
            id="dob"
            type="date"
            value={dob}
            onChange={(e) => {
              setDob(e.target.value);
              setResult(null);
            }}
            max={today}
          />
        </div>
        <div>
          <Label htmlFor="at" className="mb-1.5 block text-xs font-medium text-ink-muted">
            {t("atLabel")}
          </Label>
          <Input
            id="at"
            type="date"
            value={at}
            onChange={(e) => {
              setAt(e.target.value);
              setResult(null);
            }}
            max={today}
          />
        </div>
      </div>

      {error && <p className="text-xs text-danger">{t("invalidDate")}</p>}

      <Button onClick={calculate} disabled={!dob}>
        <CalendarDays className="size-3.5" />
        {t("calculate")}
      </Button>

      {result && (
        <div className="space-y-3">
          <div className="rounded-xl border border-accent/30 bg-accent/10 p-4 text-center">
            <p className="text-2xl font-bold leading-tight tabular-nums text-accent sm:text-3xl">
              {result.years} <span className="text-base font-medium">{t("years")}</span> {result.months}{" "}
              <span className="text-base font-medium">{t("months")}</span> {result.days}{" "}
              <span className="text-base font-medium">{t("days")}</span>
            </p>
          </div>
          <StatGrid
            items={[
              { label: t("totalDays"), value: result.totalDays },
              { label: t("totalWeeks"), value: result.totalWeeks },
              { label: t("totalMonths"), value: result.totalMonths },
            ]}
          />
        </div>
      )}
    </Card>
  );
}

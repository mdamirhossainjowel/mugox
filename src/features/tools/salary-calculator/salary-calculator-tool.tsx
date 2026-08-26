"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { RotateCcw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { NumberField, ResultRow, formatCurrency } from "@/components/tools/calculator-fields";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { breakdownSalary } from "./salary";

const TOOL_SLUG = "salary-calculator";

export default function SalaryCalculatorTool() {
  const t = useTranslations("tools.salary_calculator");
  const { trackStarted } = useToolTracking(TOOL_SLUG);

  const [monthly, setMonthly] = React.useState("");
  const startedRef = React.useRef(false);
  const result = React.useMemo(() => breakdownSalary(Number(monthly)), [monthly]);

  React.useEffect(() => {
    if (result && !startedRef.current) {
      startedRef.current = true;
      void trackStarted();
    }
    if (!result) startedRef.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!result]);

  return (
    <Card className="space-y-4 p-6">
      <NumberField id="monthly" label={t("monthlySalary")} value={monthly} onChange={setMonthly} placeholder="5000" suffix="$" />

      {result && (
        <div className="space-y-2 rounded-xl border border-border p-4">
          <ResultRow label={t("yearly")} value={formatCurrency(result.yearly)} />
          <ResultRow label={t("weekly")} value={formatCurrency(result.weekly)} />
          <ResultRow label={t("daily")} value={formatCurrency(result.daily)} />
          <ResultRow label={t("hourly")} value={formatCurrency(result.hourly)} emphasis />
        </div>
      )}

      <Button variant="ghost" size="sm" onClick={() => setMonthly("")}>
        <RotateCcw className="size-3.5" />
        {t("reset")}
      </Button>
    </Card>
  );
}

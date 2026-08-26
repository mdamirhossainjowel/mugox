"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { RotateCcw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { NumberField, ResultRow, HeroResult, formatCurrency } from "@/components/tools/calculator-fields";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { calculateEmi } from "./loan";

const TOOL_SLUG = "loan-emi-calculator";

export default function LoanEmiCalculatorTool() {
  const t = useTranslations("tools.loan_emi_calculator");
  const { trackStarted } = useToolTracking(TOOL_SLUG);

  const [amount, setAmount] = React.useState("");
  const [rate, setRate] = React.useState("");
  const [years, setYears] = React.useState("");
  const startedRef = React.useRef(false);

  const result = React.useMemo(() => calculateEmi(Number(amount), Number(rate), Number(years)), [amount, rate, years]);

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
      <div className="grid gap-3 sm:grid-cols-3">
        <NumberField id="amount" label={t("loanAmount")} value={amount} onChange={setAmount} placeholder="20000" suffix="$" />
        <NumberField id="rate" label={t("interestRate")} value={rate} onChange={setRate} placeholder="8.5" suffix="%" />
        <NumberField id="years" label={t("tenureYears")} value={years} onChange={setYears} placeholder="5" />
      </div>

      {result && (
        <div className="space-y-3">
          <HeroResult label={t("monthlyEmi")} value={formatCurrency(result.emi)} />
          <div className="space-y-2 rounded-xl border border-border p-4">
            <ResultRow label={t("totalInterest")} value={formatCurrency(result.totalInterest)} />
            <ResultRow label={t("totalRepayment")} value={formatCurrency(result.totalPayment)} emphasis />
          </div>
        </div>
      )}

      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          setAmount("");
          setRate("");
          setYears("");
        }}
      >
        <RotateCcw className="size-3.5" />
        {t("reset")}
      </Button>
    </Card>
  );
}

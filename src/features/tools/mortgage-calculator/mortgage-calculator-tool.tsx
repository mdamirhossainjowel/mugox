"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { RotateCcw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { NumberField, ResultRow, HeroResult, formatCurrency } from "@/components/tools/calculator-fields";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { calculateEmi } from "@/features/tools/loan-emi-calculator/loan";

const TOOL_SLUG = "mortgage-calculator";

export default function MortgageCalculatorTool() {
  const t = useTranslations("tools.mortgage_calculator");
  const { trackStarted } = useToolTracking(TOOL_SLUG);

  const [amount, setAmount] = React.useState("");
  const [interest, setInterest] = React.useState("");
  const [years, setYears] = React.useState("");
  const startedRef = React.useRef(false);

  const result = React.useMemo(() => calculateEmi(Number(amount), Number(interest), Number(years)), [amount, interest, years]);
  const principal = Number(amount) || 0;

  React.useEffect(() => {
    if (result && !startedRef.current) {
      startedRef.current = true;
      void trackStarted();
    }
    if (!result) startedRef.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!result]);

  const principalPct = result ? (principal / result.totalPayment) * 100 : 0;

  return (
    <Card className="space-y-4 p-6">
      <div className="grid gap-3 sm:grid-cols-3">
        <NumberField id="amount" label={t("mortgageAmount")} value={amount} onChange={setAmount} placeholder="350000" suffix="$" />
        <NumberField id="interest" label={t("interestRate")} value={interest} onChange={setInterest} placeholder="5.25" suffix="%" />
        <NumberField id="years" label={t("loanTerm")} value={years} onChange={setYears} placeholder="30" />
      </div>

      {result && (
        <div className="space-y-3">
          <HeroResult label={t("monthlyPayment")} value={formatCurrency(result.emi)} />

          <div className="space-y-2 rounded-xl border border-border p-4">
            <ResultRow label={t("totalInterest")} value={formatCurrency(result.totalInterest)} />
            <ResultRow label={t("totalRepayment")} value={formatCurrency(result.totalPayment)} emphasis />
          </div>

          <div className="space-y-2 rounded-xl border border-border p-4">
            <p className="text-xs font-medium text-ink-muted">{t("breakdown")}</p>
            <div className="flex h-3 overflow-hidden rounded-full bg-surface-raised">
              <div className="bg-accent" style={{ width: `${principalPct}%` }} />
              <div className="bg-accent/40" style={{ width: `${100 - principalPct}%` }} />
            </div>
            <div className="flex justify-between text-xs">
              <span className="flex items-center gap-1.5 text-ink-muted">
                <span className="size-2 rounded-full bg-accent" /> {t("principal")}: {formatCurrency(principal)}
              </span>
              <span className="flex items-center gap-1.5 text-ink-muted">
                <span className="size-2 rounded-full bg-accent/40" /> {t("interest")}: {formatCurrency(result.totalInterest)}
              </span>
            </div>
          </div>
        </div>
      )}

      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          setAmount("");
          setInterest("");
          setYears("");
        }}
      >
        <RotateCcw className="size-3.5" />
        {t("reset")}
      </Button>
    </Card>
  );
}

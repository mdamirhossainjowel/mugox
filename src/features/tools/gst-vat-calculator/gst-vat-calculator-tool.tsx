"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { RotateCcw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { NumberField, ResultRow, formatCurrency } from "@/components/tools/calculator-fields";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { calculateGst } from "./gst";

const TOOL_SLUG = "gst-vat-calculator";

export default function GstVatCalculatorTool() {
  const t = useTranslations("tools.gst_vat_calculator");
  const { trackStarted } = useToolTracking(TOOL_SLUG);

  const [amount, setAmount] = React.useState("");
  const [tax, setTax] = React.useState("15");
  const [mode, setMode] = React.useState<"add" | "remove">("add");
  const startedRef = React.useRef(false);

  const result = React.useMemo(() => calculateGst(Number(amount), Number(tax), mode), [amount, tax, mode]);

  React.useEffect(() => {
    if (result && !startedRef.current) {
      startedRef.current = true;
      void trackStarted({ mode });
    }
    if (!result) startedRef.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!result]);

  return (
    <Card className="space-y-4 p-6">
      <div className="flex gap-2">
        {(["add", "remove"] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={cn(
              "flex-1 rounded-xl border py-2 text-sm font-medium transition-colors",
              mode === m ? "border-accent bg-accent/10 text-accent" : "border-border text-ink-muted",
            )}
          >
            {m === "add" ? t("addTax") : t("removeTax")}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField id="amount" label={t("amount")} value={amount} onChange={setAmount} placeholder="1000" suffix="$" />
        <NumberField id="tax" label={t("taxRate")} value={tax} onChange={setTax} placeholder="15" suffix="%" />
      </div>

      {result && (
        <div className="space-y-2 rounded-xl border border-border p-4">
          <ResultRow label={t("baseAmount")} value={formatCurrency(result.base)} />
          <ResultRow label={t("taxAmount")} value={formatCurrency(result.tax)} />
          <ResultRow label={t("total")} value={formatCurrency(result.total)} emphasis />
        </div>
      )}

      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          setAmount("");
          setTax("15");
        }}
      >
        <RotateCcw className="size-3.5" />
        {t("reset")}
      </Button>
    </Card>
  );
}

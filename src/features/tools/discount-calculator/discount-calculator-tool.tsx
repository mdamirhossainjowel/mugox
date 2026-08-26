"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { RotateCcw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { NumberField, ResultRow, formatCurrency } from "@/components/tools/calculator-fields";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { calculateDiscount } from "./discount";

const TOOL_SLUG = "discount-calculator";

export default function DiscountCalculatorTool() {
  const t = useTranslations("tools.discount_calculator");
  const { trackStarted } = useToolTracking(TOOL_SLUG);

  const [price, setPrice] = React.useState("");
  const [discount, setDiscount] = React.useState("");
  const startedRef = React.useRef(false);

  const result = React.useMemo(() => calculateDiscount(Number(price), Number(discount)), [price, discount]);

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
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField id="price" label={t("originalPrice")} value={price} onChange={setPrice} placeholder="100" suffix="$" />
        <NumberField id="discount" label={t("discountPct")} value={discount} onChange={setDiscount} placeholder="20" suffix="%" />
      </div>

      {result && (
        <div className="space-y-2 rounded-xl border border-border p-4">
          <ResultRow label={t("youSave")} value={formatCurrency(result.saved)} />
          <ResultRow label={t("finalPrice")} value={formatCurrency(result.finalPrice)} emphasis />
        </div>
      )}

      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          setPrice("");
          setDiscount("");
        }}
      >
        <RotateCcw className="size-3.5" />
        {t("reset")}
      </Button>
    </Card>
  );
}

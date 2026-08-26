"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { RotateCcw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { minutesBetween, formatMinutes, addTime, convertHours, pad } from "./time";

const TOOL_SLUG = "time-calculator";
type Mode = "difference" | "add" | "convert";

export default function TimeCalculatorTool() {
  const t = useTranslations("tools.time_calculator");
  const { trackStarted } = useToolTracking(TOOL_SLUG);

  const [mode, setMode] = React.useState<Mode>("difference");
  const [start, setStart] = React.useState("09:00");
  const [end, setEnd] = React.useState("17:30");
  const [time, setTime] = React.useState("08:00");
  const [hours, setHours] = React.useState(2);
  const [mins, setMins] = React.useState(30);
  const [operation, setOperation] = React.useState<"add" | "subtract">("add");
  const [totalHours, setTotalHours] = React.useState(100);

  const difference = React.useMemo(() => formatMinutes(minutesBetween(start, end)), [start, end]);
  const result = React.useMemo(() => {
    const sign = operation === "add" ? 1 : -1;
    return addTime(time, sign * hours, sign * mins);
  }, [time, hours, mins, operation]);
  const converted = React.useMemo(() => convertHours(totalHours), [totalHours]);

  function changeMode(m: Mode) {
    setMode(m);
    void trackStarted({ mode: m });
  }

  function reset() {
    setMode("difference");
    setStart("09:00");
    setEnd("17:30");
    setTime("08:00");
    setHours(2);
    setMins(30);
    setOperation("add");
    setTotalHours(100);
  }

  const modes: { key: Mode; label: string; hint: string }[] = [
    { key: "difference", label: t("modes.difference"), hint: t("modes.differenceHint") },
    { key: "add", label: t("modes.add"), hint: t("modes.addHint") },
    { key: "convert", label: t("modes.convert"), hint: t("modes.convertHint") },
  ];

  return (
    <Card className="space-y-5 p-6">
      <div className="grid gap-2 sm:grid-cols-3">
        {modes.map((m) => (
          <button
            key={m.key}
            onClick={() => changeMode(m.key)}
            className={cn(
              "rounded-xl border p-3 text-left transition-colors",
              mode === m.key ? "border-accent bg-accent/10" : "border-border hover:border-border-strong",
            )}
          >
            <p className="text-sm font-semibold text-ink">{m.label}</p>
            <p className="mt-0.5 text-[11px] text-ink-faint">{m.hint}</p>
          </button>
        ))}
      </div>

      {mode === "difference" && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("startTime")}</Label>
              <Input type="time" value={start} onChange={(e) => setStart(e.target.value)} />
            </div>
            <div>
              <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("endTime")}</Label>
              <Input type="time" value={end} onChange={(e) => setEnd(e.target.value)} />
            </div>
          </div>
          <div className="rounded-xl border border-accent/30 bg-accent/10 p-4 text-center">
            <p className="text-xs text-accent/80">{t("duration")}</p>
            <p className="mt-1 text-2xl font-bold text-accent">
              {difference.days > 0 && `${difference.days}${t("d")} `}
              {difference.hours}
              {t("h")} {difference.minutes}
              {t("m")}
            </p>
          </div>
        </div>
      )}

      {mode === "add" && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("time")}</Label>
              <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            </div>
            <div>
              <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("operation")}</Label>
              <select
                value={operation}
                onChange={(e) => setOperation(e.target.value as "add" | "subtract")}
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-ink"
              >
                <option value="add">{t("add")}</option>
                <option value="subtract">{t("subtract")}</option>
              </select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("hours")}</Label>
              <Input type="number" min={0} value={hours} onChange={(e) => setHours(Number(e.target.value))} />
            </div>
            <div>
              <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("minutes")}</Label>
              <Input type="number" min={0} max={59} value={mins} onChange={(e) => setMins(Number(e.target.value))} />
            </div>
          </div>
          <div className="rounded-xl border border-accent/30 bg-accent/10 p-4 text-center">
            <p className="text-xs text-accent/80">{t("result")}</p>
            <p className="mt-1 text-3xl font-bold text-accent">
              {pad(result.hour)}:{pad(result.minute)}
            </p>
          </div>
        </div>
      )}

      {mode === "convert" && (
        <div className="space-y-4">
          <div>
            <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("totalHours")}</Label>
            <Input type="number" min={0} value={totalHours} onChange={(e) => setTotalHours(Number(e.target.value))} />
          </div>
          <div className="rounded-xl border border-accent/30 bg-accent/10 p-4 text-center">
            <p className="text-xs text-accent/80">{t("convertedTime")}</p>
            <p className="mt-1 text-2xl font-bold text-accent">
              {converted.days}
              {t("d")} {converted.hours}
              {t("h")}
            </p>
          </div>
        </div>
      )}

      <Button variant="ghost" size="sm" onClick={reset}>
        <RotateCcw className="size-3.5" />
        {t("reset")}
      </Button>
    </Card>
  );
}

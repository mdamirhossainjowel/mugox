"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Plus, RotateCcw, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import {
  GRADING_SYSTEMS,
  SCALE,
  createSemester,
  createSubject,
  calculateCgpa,
  type GradingSystem,
  type CgpaSemester,
} from "./cgpa";

const TOOL_SLUG = "cgpa-calculator";

export default function CgpaCalculatorTool() {
  const t = useTranslations("tools.cgpa_calculator");
  const { trackStarted } = useToolTracking(TOOL_SLUG);

  const [system, setSystem] = React.useState<GradingSystem>("germany");
  const [customScale, setCustomScale] = React.useState(100);
  const [semesters, setSemesters] = React.useState<CgpaSemester[]>([createSemester()]);

  const current = system === "custom" ? { min: 0, max: customScale } : SCALE[system];

  function updateSubject(semesterId: number, subjectId: number, field: "grade" | "credit", value: number) {
    setSemesters((prev) =>
      prev.map((s) =>
        s.id !== semesterId
          ? s
          : { ...s, subjects: s.subjects.map((sub) => (sub.id !== subjectId ? sub : { ...sub, [field]: value })) },
      ),
    );
  }

  function addSubject(semesterId: number) {
    setSemesters((prev) => prev.map((s) => (s.id !== semesterId ? s : { ...s, subjects: [...s.subjects, createSubject()] })));
  }

  function removeSubject(semesterId: number, subjectId: number) {
    setSemesters((prev) =>
      prev.map((s) => {
        if (s.id !== semesterId || s.subjects.length === 1) return s;
        return { ...s, subjects: s.subjects.filter((sub) => sub.id !== subjectId) };
      }),
    );
  }

  function addSemester() {
    setSemesters((prev) => [...prev, createSemester()]);
    void trackStarted({ action: "add_semester" });
  }

  function removeSemester(id: number) {
    setSemesters((prev) => (prev.length > 1 ? prev.filter((s) => s.id !== id) : prev));
  }

  function reset() {
    setSystem("germany");
    setCustomScale(100);
    setSemesters([createSemester()]);
  }

  const { cgpa, totalCredits } = calculateCgpa(semesters);
  const lowerIsBetter = system === "germany";

  return (
    <Card className="space-y-5 p-6">
      <div>
        <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("gradingSystem")}</Label>
        <select
          value={system}
          onChange={(e) => setSystem(e.target.value as GradingSystem)}
          className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {GRADING_SYSTEMS.map((sys) => (
            <option key={sys} value={sys}>
              {t(`systems.${sys}`)}
            </option>
          ))}
        </select>
        {system === "custom" && (
          <div className="mt-3">
            <Label className="mb-1.5 block text-xs font-medium text-ink-muted">{t("maxGrade")}</Label>
            <Input type="number" min={1} value={customScale} onChange={(e) => setCustomScale(Number(e.target.value))} />
          </div>
        )}
      </div>

      <div className="space-y-4">
        {semesters.map((semester, sIndex) => (
          <div key={semester.id} className="space-y-3 rounded-xl border border-border p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-ink">
                {t("semester")} {sIndex + 1}
              </p>
              {semesters.length > 1 && (
                <Button variant="ghost" size="icon" onClick={() => removeSemester(semester.id)} aria-label={t("remove")}>
                  <Trash2 className="size-3.5" />
                </Button>
              )}
            </div>

            {semester.subjects.map((subject, subIndex) => (
              <div key={subject.id} className="flex items-end gap-2">
                <div className="flex-1">
                  <Label className="mb-1 block text-[11px] text-ink-faint">
                    {t("subject")} {subIndex + 1}
                  </Label>
                  <Input
                    type="number"
                    min={current.min}
                    max={current.max}
                    step="0.01"
                    value={subject.grade}
                    onChange={(e) => updateSubject(semester.id, subject.id, "grade", Number(e.target.value))}
                  />
                </div>
                <div className="w-24">
                  <Label className="mb-1 block text-[11px] text-ink-faint">{t("credits")}</Label>
                  <Input
                    type="number"
                    min={1}
                    value={subject.credit}
                    onChange={(e) => updateSubject(semester.id, subject.id, "credit", Number(e.target.value))}
                  />
                </div>
                {semester.subjects.length > 1 && (
                  <Button variant="ghost" size="icon" onClick={() => removeSubject(semester.id, subject.id)}>
                    <Trash2 className="size-3.5" />
                  </Button>
                )}
              </div>
            ))}

            <Button variant="outline" size="sm" onClick={() => addSubject(semester.id)}>
              <Plus className="size-3.5" />
              {t("addSubject")}
            </Button>
          </div>
        ))}
      </div>

      <Button variant="outline" size="sm" onClick={addSemester}>
        <Plus className="size-3.5" />
        {t("addSemester")}
      </Button>

      <div className="space-y-2 rounded-xl border border-accent/30 bg-accent/10 p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs text-accent/80">{t("cgpaLabel")}</span>
          <span className="text-3xl font-bold tabular-nums text-accent">{cgpa.toFixed(2)}</span>
        </div>
        <div className="flex items-center justify-between text-xs text-ink-muted">
          <span>{t("totalCredits")}</span>
          <span>{totalCredits}</span>
        </div>
        <p className="text-xs font-medium text-accent">{lowerIsBetter ? t("lowerIsBetter") : t("higherIsBetter")}</p>
      </div>

      <Button variant="ghost" size="sm" onClick={reset}>
        <RotateCcw className="size-3.5" />
        {t("reset")}
      </Button>
    </Card>
  );
}

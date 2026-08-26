"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Plus, RotateCcw, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToolTracking } from "@/features/tools/use-tool-tracking";
import { calculateGpa, GRADE_KEYS, type GpaCourse } from "./gpa";

const TOOL_SLUG = "gpa-calculator";

export default function GpaCalculatorTool() {
  const t = useTranslations("tools.gpa_calculator");
  const { trackStarted } = useToolTracking(TOOL_SLUG);
  const [courses, setCourses] = React.useState<GpaCourse[]>([{ grade: "A", credit: 3 }]);

  function updateCourse(index: number, field: keyof GpaCourse, value: string | number) {
    setCourses((prev) => prev.map((c, i) => (i === index ? { ...c, [field]: value } : c)));
  }

  function addCourse() {
    setCourses((prev) => [...prev, { grade: "A", credit: 3 }]);
    void trackStarted({ action: "add_course" });
  }

  function removeCourse(index: number) {
    setCourses((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  }

  const gpa = calculateGpa(courses);

  return (
    <Card className="space-y-4 p-6">
      <div className="space-y-2">
        {courses.map((course, index) => (
          <div key={index} className="flex items-center gap-2">
            <select
              value={course.grade}
              onChange={(e) => updateCourse(index, "grade", e.target.value)}
              className="h-10 flex-1 rounded-lg border border-border bg-surface px-3 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {GRADE_KEYS.map((grade) => (
                <option key={grade} value={grade}>
                  {grade}
                </option>
              ))}
            </select>
            <Input
              type="number"
              min={1}
              value={course.credit}
              onChange={(e) => updateCourse(index, "credit", Number(e.target.value))}
              placeholder={t("credits")}
              className="w-24"
              aria-label={t("credits")}
            />
            {courses.length > 1 && (
              <Button variant="ghost" size="icon" onClick={() => removeCourse(index)} aria-label={t("remove")}>
                <Trash2 className="size-3.5" />
              </Button>
            )}
          </div>
        ))}
      </div>

      <Button variant="outline" size="sm" onClick={addCourse}>
        <Plus className="size-3.5" />
        {t("addCourse")}
      </Button>

      <div className="rounded-xl border border-accent/30 bg-accent/10 p-4 text-center">
        <p className="text-3xl font-bold tabular-nums text-accent">{gpa.toFixed(2)}</p>
        <p className="mt-1 text-xs text-accent/80">{t("gpaLabel")}</p>
      </div>

      <Button variant="ghost" size="sm" onClick={() => setCourses([{ grade: "A", credit: 3 }])}>
        <RotateCcw className="size-3.5" />
        {t("reset")}
      </Button>
    </Card>
  );
}

import { cn } from "@/lib/utils";

export interface StatItem {
  label: string;
  value: string | number;
  tone?: "default" | "success" | "danger";
}

const toneClass: Record<NonNullable<StatItem["tone"]>, string> = {
  default: "text-ink",
  success: "text-success",
  danger: "text-danger",
};

// Static map — Tailwind's compiler only picks up class names it can see
// literally in source, so these can't be built with template strings.
const COLS_SM: Record<number, string> = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "sm:grid-cols-4",
  5: "sm:grid-cols-5",
  6: "sm:grid-cols-6",
};
const COLS_BASE: Record<number, string> = {
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-2",
  5: "grid-cols-3",
  6: "grid-cols-3",
};

export function StatGrid({ items, className }: { items: StatItem[]; className?: string }) {
  const count = Math.min(Math.max(items.length, 2), 6);
  return (
    <div className={cn("grid gap-2", COLS_BASE[count], COLS_SM[count], className)}>
      {items.map((item) => (
        <div key={item.label} className="rounded-xl border border-border bg-surface p-3 text-center">
          <p className={cn("text-lg font-bold tabular-nums", toneClass[item.tone ?? "default"])}>
            {typeof item.value === "number" ? item.value.toLocaleString() : item.value}
          </p>
          <p className="mt-0.5 text-[11px] text-ink-faint">{item.label}</p>
        </div>
      ))}
    </div>
  );
}

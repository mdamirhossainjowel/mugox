import { cn } from "@/lib/utils";

export interface ResultRowItem {
  label: string;
  value: string;
  emphasis?: boolean;
}

export function ResultRows({ items, className }: { items: ResultRowItem[]; className?: string }) {
  return (
    <div className={cn("space-y-3 rounded-xl border border-border bg-surface p-5", className)}>
      {items.map((item) => (
        <div key={item.label} className="flex items-center justify-between gap-4">
          <span className={cn("text-sm", item.emphasis ? "font-medium text-ink" : "text-ink-muted")}>{item.label}</span>
          <strong className={cn("tabular-nums text-ink", item.emphasis ? "text-lg" : "text-sm")}>{item.value}</strong>
        </div>
      ))}
    </div>
  );
}

import { cn } from "@/lib/utils";

/** Premium shimmer skeleton — used for any loading placeholder across the app. */
function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-md bg-[linear-gradient(90deg,var(--color-surface)_25%,var(--color-surface-raised)_37%,var(--color-surface)_63%)] bg-[length:400%_100%] animate-shimmer",
        className,
      )}
      {...props}
    />
  );
}

export { Skeleton };

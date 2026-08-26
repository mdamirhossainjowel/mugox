"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { Palette } from "lucide-react";
import { themes, themeMeta } from "@/config/theme.config";
import { useMounted } from "@/hooks/use-mounted";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ThemeToggle() {
  const t = useTranslations();
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();
  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function onClickAway(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClickAway);
    return () => document.removeEventListener("mousedown", onClickAway);
  }, []);

  return (
    <div className="relative" ref={rootRef}>
      <Button
        variant="ghost"
        size="icon"
        aria-label={t("theme.toggleLabel")}
        onClick={() => setOpen((v) => !v)}
      >
        <Palette className="size-4" />
      </Button>
      {open && mounted && (
        <div className="absolute right-0 top-full mt-2 w-44 rounded-lg border border-border bg-surface-raised p-1 shadow-ambient z-50">
          {themes.map((name) => (
            <button
              key={name}
              onClick={() => {
                setTheme(name);
                setOpen(false);
              }}
              className={cn(
                "flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-sm text-ink hover:bg-surface transition-colors",
                theme === name && "text-accent",
              )}
            >
              {t(themeMeta[name].labelKey)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

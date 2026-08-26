"use client";

import * as React from "react";
import { useLocale } from "next-intl";
import { Globe } from "lucide-react";
import { routing } from "@/i18n/routing";
import { usePathname, Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const localeLabels: Record<string, string> = {
  en: "English",
  es: "Español",
  fr: "Français",
  de: "Deutsch",
  pt: "Português",
  ar: "العربية",
  hi: "हिन्दी",
  zh: "中文",
  ja: "日本語",
  ko: "한국어",
  ru: "Русский",
  bn: "বাংলা",
  id: "Bahasa Indonesia",
  it: "Italiano",
  tr: "Türkçe",
  vi: "Tiếng Việt",
};

export function LocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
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
      <Button variant="ghost" size="icon" aria-label="Change language" onClick={() => setOpen((v) => !v)}>
        <Globe className="size-4" />
      </Button>
      {open && (
        <div className="absolute right-0 top-full mt-2 max-h-80 w-44 overflow-y-auto rounded-lg border border-border bg-surface-raised p-1 shadow-ambient z-50">
          {routing.locales.map((l) => (
            // A real <Link> (not a button + router.replace) — next-intl
            // renders a genuine <a> for cross-locale links rather than a
            // client-side soft navigation, which is the more robust choice
            // here: it goes through the full request/middleware/cookie
            // cycle every time, with no risk of a stale client-router
            // cache or a soft-nav skipping locale re-resolution.
            <Link
              key={l}
              href={pathname}
              locale={l}
              onClick={() => setOpen(false)}
              className={cn(
                "flex w-full items-center rounded-md px-2.5 py-1.5 text-sm text-ink hover:bg-surface transition-colors",
                locale === l && "text-accent",
              )}
            >
              {localeLabels[l] ?? l}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

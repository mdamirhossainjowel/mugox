"use client";

import { useTranslations } from "next-intl";
import { adminNav } from "@/config/nav.config";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export function AdminTabs() {
  const t = useTranslations();
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 border-b border-border">
      {adminNav.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "border-b-2 border-transparent px-3 py-2.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink",
              active && "border-accent text-ink",
            )}
          >
            {t(item.labelKey)}
          </Link>
        );
      })}
    </nav>
  );
}

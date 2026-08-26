"use client";

import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { trackEvent } from "@/components/analytics/analytics";

/**
 * Wraps a tool/category link with click analytics. Deliberately takes
 * only primitive props (strings) plus already-rendered `children` — never
 * a whole ToolDefinition/CategorySummary object, since those carry
 * non-serializable fields (ToolDefinition.loadComponent is a function)
 * that can't cross the Server → Client Component boundary as props.
 */
export function TrackedToolLink({
  href,
  slug,
  category,
  source,
  className,
  children,
}: {
  href: string;
  slug: string;
  category: string;
  source: string;
  className?: string;
  children: ReactNode;
}) {
  function handleClick() {
    trackEvent("tool_card_click", { slug, category, source });
    if (source === "featured") {
      trackEvent("featured_tool_click", { slug, category });
    }
  }

  return (
    <Link href={href} onClick={handleClick} className={className}>
      {children}
    </Link>
  );
}

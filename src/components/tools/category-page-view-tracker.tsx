"use client";

import * as React from "react";
import { trackEvent } from "@/components/analytics/analytics";

/** Fires tool_category_view once on mount. Client-side for the same
 * reason ToolPageViewTracker is: it's a GA/GTM-style event, not a
 * DB-backed usage count, so it never needs to touch cookies/headers
 * during the category page's static render. */
export function CategoryPageViewTracker({ category }: { category: string }) {
  React.useEffect(() => {
    trackEvent("tool_category_view", { category });
  }, [category]);

  return null;
}

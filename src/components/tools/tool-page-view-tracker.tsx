"use client";

import * as React from "react";
import { trackToolEvent } from "@/features/tools/actions";

/**
 * Fires page_view tracking once on mount, client-side. Deliberately NOT
 * done from the tool page's Server Component: that page is statically
 * generated (generateStaticParams), and any code touching cookies/headers
 * (which auth() needs, to know who's viewing) synchronously during render
 * forces Next.js to bail out of static generation for the whole route —
 * confirmed by build warnings before this was moved here. Page-view
 * tracking doesn't need to participate in the render/static-generation
 * decision at all, so it doesn't.
 */
export function ToolPageViewTracker({ slug }: { slug: string }) {
  React.useEffect(() => {
    trackToolEvent(slug, "page_view").catch(() => {});
  }, [slug]);

  return null;
}

"use client";

import * as React from "react";
import { trackEvent } from "@/components/analytics/analytics";

export function HomepageViewTracker() {
  React.useEffect(() => {
    trackEvent("homepage_view");
  }, []);

  return null;
}

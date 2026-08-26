"use client";

import * as React from "react";
import { env } from "@/config/env";
import { getFeatureFlags } from "@/config/feature-flags.config";
import { cn } from "@/lib/utils";

/**
 * Ads Layer — AdSense infrastructure only. Renders nothing (not even a
 * reserved-space div with ad styling) until `adsEnabled` is flagged on and
 * a real AdSense client ID is configured, per the brief: infrastructure now,
 * no visible ads yet.
 */
export function AdSlot({ slot, className }: { slot: string; className?: string }) {
  const { adsEnabled } = getFeatureFlags();
  const ref = React.useRef<HTMLModElement>(null);

  React.useEffect(() => {
    if (!adsEnabled || !env.NEXT_PUBLIC_ADSENSE_CLIENT_ID) return;
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
    } catch {
      // AdSense script not loaded yet — safe to ignore in the foundation phase.
    }
  }, [adsEnabled]);

  if (!adsEnabled || !env.NEXT_PUBLIC_ADSENSE_CLIENT_ID) return null;

  return (
    <ins
      ref={ref}
      className={cn("adsbygoogle block", className)}
      style={{ display: "block" }}
      data-ad-client={env.NEXT_PUBLIC_ADSENSE_CLIENT_ID}
      data-ad-slot={slot}
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  );
}

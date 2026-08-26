"use client";

import * as React from "react";
import { trackEvent } from "@/components/analytics/analytics";
import { cn } from "@/lib/utils";

/**
 * Affiliate Marketing infrastructure
 * Wraps any outbound affiliate/partner link with the attributes Google
 * expects for paid/sponsored links (rel="sponsored"), opens safely in a
 * new tab, and fires a trackable analytics event on click so affiliate
 * performance shows up alongside everything else in GA/GTM — no separate
 * tracking setup needed per link.
 */
export function AffiliateLink({
  href,
  network,
  children,
  className,
}: {
  href: string;
  /** Short identifier for the affiliate network/program, e.g. "amazon", "envato" — goes into the tracked event so conversion-by-network is queryable in GA. */
  network: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="sponsored noopener noreferrer"
      className={cn(className)}
      onClick={() => trackEvent("affiliate_link_click", { network, href })}
    >
      {children}
    </a>
  );
}

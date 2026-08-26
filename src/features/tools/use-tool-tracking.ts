"use client";

import * as React from "react";
import { trackEvent } from "@/components/analytics/analytics";
import { trackToolEvent, recordToolHistory } from "@/features/tools/actions";

export interface ToolLimitState {
  remaining: number;
  limit: number;
}

/**
 * Every tool needs the same three-layer tracking: a client analytics
 * event (fire-and-forget), a server usage-limit check + event log (gates
 * "started"), and an optional history record. This hook centralizes that
 * so each tool component only calls trackStarted()/trackCompleted()/etc.
 * instead of re-implementing the try/catch fail-open dance every time.
 */
export function useToolTracking(slug: string) {
  const [limitState, setLimitState] = React.useState<ToolLimitState | null>(null);

  /** Call before running the tool's work. Returns false if the free-tier limit is hit — callers should stop. */
  const trackStarted = React.useCallback(
    async (metadata?: Record<string, unknown>): Promise<boolean> => {
      trackEvent("tool_started", { tool: slug, ...metadata });
      let allowed = true;
      try {
        const result = await trackToolEvent(slug, "started");
        allowed = result.allowed;
        if (result.usage) setLimitState({ remaining: result.usage.remaining, limit: result.usage.limit });
      } catch {
        allowed = true; // never let a tracking hiccup block the tool itself
      }
      return allowed;
    },
    [slug],
  );

  const trackCompleted = React.useCallback(
    (metadata?: Record<string, unknown>) => {
      trackEvent("tool_completed", { tool: slug, ...metadata });
      void trackToolEvent(slug, "completed", metadata).catch(() => {});
    },
    [slug],
  );

  const trackFailed = React.useCallback(
    (reason?: string) => {
      trackEvent("tool_failed", { tool: slug, reason });
      void trackToolEvent(slug, "failed").catch(() => {});
    },
    [slug],
  );

  const trackDownload = React.useCallback(
    (metadata?: Record<string, unknown>) => {
      trackEvent("download_clicked", { tool: slug, ...metadata });
      void trackToolEvent(slug, "download_clicked").catch(() => {});
    },
    [slug],
  );

  const trackCopy = React.useCallback(() => {
    trackEvent("copy_clicked", { tool: slug });
    void trackToolEvent(slug, "copy_clicked").catch(() => {});
  }, [slug]);

  const trackShare = React.useCallback(() => {
    trackEvent("share_clicked", { tool: slug });
    void trackToolEvent(slug, "share_clicked").catch(() => {});
  }, [slug]);

  const recordHistory = React.useCallback(
    (input?: Record<string, unknown>, output?: Record<string, unknown>) => {
      void recordToolHistory({ slug, input, output }).catch(() => {});
    },
    [slug],
  );

  return { limitState, trackStarted, trackCompleted, trackFailed, trackDownload, trackCopy, trackShare, recordHistory };
}

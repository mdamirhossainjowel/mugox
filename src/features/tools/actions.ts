"use server";

import { headers } from "next/headers";
import { z } from "zod";
import type { Prisma } from "@/generated/prisma";
import { auth } from "@/auth";
import { prisma } from "@/lib/db/prisma";
import { checkToolUsageLimit, type UsageLimitResult } from "@/lib/tools/limits";
import { getToolBySlug } from "@/config/tools.config";
import { TOOL_ACTIONS } from "@/types/tool";
import { logger } from "@/lib/logger";

const trackSchema = z.object({
  slug: z.string(),
  action: z.enum(TOOL_ACTIONS),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

/**
 * Ensures a Tool row exists for a registry entry, creating it on first use
 * if needed. The static registry (config/tools.config.ts) is the source
 * of truth for what tools exist; this lazily mirrors that into the DB the
 * first time a tool is actually used, rather than requiring a manual
 * seed/migration step every time a tool is added.
 *
 * Returns null (rather than throwing) if the DB is unreachable — callers
 * treat that as "tracking/limits unavailable this run," not a hard
 * failure. See the module-level note on trackToolEvent for why.
 */
async function ensureToolRow(slug: string) {
  const definition = getToolBySlug(slug);
  if (!definition) return null;

  try {
    return await prisma.tool.upsert({
      where: { slug },
      update: {},
      create: {
        slug: definition.slug,
        name: slug, // display name comes from translations at render time; this is just a DB label
        category: definition.category,
        description: "",
        icon: definition.icon,
        isPremium: definition.isPremium,
      },
    });
  } catch (error) {
    logger.warn("Could not reach the database to register the tool row", { error, slug });
    return null;
  }
}

/**
 * Analytics Layer + Usage Limits, combined
 * Every tool interaction (page view, started, completed, download, etc.)
 * goes through this one action. For "started" it also enforces the
 * free-tier daily limit before recording — callers should check `allowed`
 * before letting the tool actually run.
 *
 * IMPORTANT — fails open, never blocks the tool itself: this entire
 * function is wrapped so that if the database is unreachable (not yet
 * provisioned, `DATABASE_URL` misconfigured, network hiccup — any of
 * which is a fully expected state early in a project's life, not an edge
 * case), it logs a warning and returns `{ allowed: true }` rather than
 * throwing. A client-side tool's core function should never depend on a
 * database being up; the alternative (letting a DB outage take down every
 * tool for every visitor) is a far worse failure mode than temporarily
 * losing usage-limit enforcement or an analytics event. The one exception
 * is validation (a malformed call) — that's a real bug, not an outage, so
 * it still reports `allowed: false`.
 */
export async function trackToolEvent(
  slug: string,
  action: (typeof TOOL_ACTIONS)[number],
  metadata?: Record<string, unknown>,
): Promise<{ allowed: boolean; usage?: UsageLimitResult }> {
  const parsed = trackSchema.safeParse({ slug, action, metadata });
  if (!parsed.success) return { allowed: false };

  try {
    const tool = await ensureToolRow(parsed.data.slug);
    if (!tool) return { allowed: true }; // DB unavailable (or unknown tool) — let the tool run unmetered rather than blocking it

    const session = await auth().catch(() => null);
    const userId = session?.user?.id ?? null;

    let usage: UsageLimitResult | undefined;
    const isGatedAction = parsed.data.action === "started";

    if (isGatedAction) {
      const subscription = userId ? await prisma.subscription.findUnique({ where: { userId } }) : null;
      const identifier = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

      usage = await checkToolUsageLimit({
        toolId: tool.id,
        userId,
        userPlan: subscription?.plan ?? "free",
        identifier,
      });

      if (!usage.allowed) {
        return { allowed: false, usage };
      }
    }

    await prisma.toolUsageEvent.create({
      data: {
        toolId: tool.id,
        userId,
        action: parsed.data.action,
        metadata: parsed.data.metadata as Prisma.InputJsonValue | undefined,
      },
    });

    return { allowed: true, usage };
  } catch (error) {
    logger.warn("Tool usage tracking failed — letting the tool run unmetered for this call", { error, slug, action });
    return { allowed: true };
  }
}

const historySchema = z.object({
  slug: z.string(),
  input: z.record(z.string(), z.unknown()).optional(),
  output: z.record(z.string(), z.unknown()).optional(),
});

/** Optional: record a run's before/after metadata (sizes, format, ratio — never the file itself). Same fail-open reasoning as trackToolEvent. */
export async function recordToolHistory(values: z.infer<typeof historySchema>) {
  const parsed = historySchema.safeParse(values);
  if (!parsed.success) return;

  try {
    const tool = await ensureToolRow(parsed.data.slug);
    if (!tool) return;

    const session = await auth().catch(() => null);

    await prisma.toolHistory.create({
      data: {
        toolId: tool.id,
        userId: session?.user?.id ?? null,
        input: parsed.data.input as Prisma.InputJsonValue | undefined,
        output: parsed.data.output as Prisma.InputJsonValue | undefined,
      },
    });
  } catch (error) {
    logger.warn("Failed to record tool history", { error, slug: parsed.data.slug });
  }
}

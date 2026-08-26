import { prisma } from "@/lib/db/prisma";
import { rateLimit } from "@/lib/security/rate-limit";
import { hasAtLeastPlan } from "@/lib/premium";
import type { Plan } from "@/types/subscription";

/**
 * Tool usage limits
 * Free tier: capped runs per day. Premium (pro+): unlimited. Two identity
 * paths, since a tool must work for anonymous visitors, not just logged-in
 * users — both count *attempts* ("started"), not just successful
 * completions, so retrying a failed run can't be used to bypass the cap,
 * and the two paths behave identically:
 *  - Anonymous (no userId): limited by IP via the existing in-memory
 *    rate-limiter (lib/security/rate-limit.ts) — same trade-offs documented
 *    there (per-instance, not distributed).
 *  - Logged-in free user: limited by counting today's "started" events in
 *    the database, which is authoritative regardless of how many server
 *    instances are running.
 */

export const FREE_ANONYMOUS_DAILY_LIMIT = 5;
export const FREE_USER_DAILY_LIMIT = 15;

export interface UsageLimitResult {
  allowed: boolean;
  remaining: number;
  limit: number;
}

function startOfTodayUTC(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export async function checkToolUsageLimit({
  toolId,
  userId,
  userPlan,
  identifier,
}: {
  toolId: string;
  userId: string | null;
  userPlan: Plan | null;
  /** IP address (or other stable per-visitor key) for anonymous rate limiting. */
  identifier: string;
}): Promise<UsageLimitResult> {
  if (userPlan && hasAtLeastPlan(userPlan, "pro")) {
    return { allowed: true, remaining: Infinity, limit: Infinity };
  }

  if (userId) {
    const usedToday = await prisma.toolUsageEvent.count({
      where: { toolId, userId, action: "started", createdAt: { gte: startOfTodayUTC() } },
    });
    return {
      allowed: usedToday < FREE_USER_DAILY_LIMIT,
      remaining: Math.max(0, FREE_USER_DAILY_LIMIT - usedToday),
      limit: FREE_USER_DAILY_LIMIT,
    };
  }

  const { success, remaining } = rateLimit(`tool:${toolId}:${identifier}`, FREE_ANONYMOUS_DAILY_LIMIT, 24 * 60 * 60 * 1000);
  return { allowed: success, remaining, limit: FREE_ANONYMOUS_DAILY_LIMIT };
}

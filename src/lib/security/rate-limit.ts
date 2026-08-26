/**
 * Security Layer — rate limiting
 * In-memory sliding-window limiter. Good enough for a single-instance
 * deployment or local dev; on serverless/multi-instance hosting each
 * instance keeps its own counters, so this under-counts abuse spread
 * across instances. The interface is deliberately tiny so swapping in a
 * shared backend (Upstash Redis + `@upstash/ratelimit` is the standard
 * choice on Vercel) later means rewriting this one file, not every call
 * site — every caller already just does `const { success } = await
 * rateLimit(key, ...)`.
 */

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

// Prevents unbounded memory growth from one-off keys (e.g. per-IP) —
// sweeps expired buckets on a timer rather than on every call.
setInterval(
  () => {
    const now = Date.now();
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt < now) buckets.delete(key);
    }
  },
  5 * 60 * 1000,
).unref?.();

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  resetAt: number;
}

/**
 * @param key         Unique identifier for the thing being limited, e.g.
 *                     `login:${email}` or `checkout:${userId}`.
 * @param limit        Max requests allowed within `windowMs`.
 * @param windowMs      Window size in milliseconds.
 */
export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  const existing = buckets.get(key);

  if (!existing || existing.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { success: true, remaining: limit - 1, resetAt: now + windowMs };
  }

  if (existing.count >= limit) {
    return { success: false, remaining: 0, resetAt: existing.resetAt };
  }

  existing.count += 1;
  return { success: true, remaining: limit - existing.count, resetAt: existing.resetAt };
}

/** Common presets so call sites don't invent their own numbers. */
export const rateLimitPresets = {
  login: { limit: 10, windowMs: 5 * 60 * 1000 }, // 10 attempts / 5 min per email
  register: { limit: 5, windowMs: 60 * 60 * 1000 }, // 5 accounts / hour per IP
  checkout: { limit: 20, windowMs: 60 * 60 * 1000 }, // 20 checkout attempts / hour per user
} as const;

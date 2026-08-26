/**
 * Security Layer — CSRF (API routes)
 * Next.js Server Actions already verify the request Origin against the
 * deployment's allowed origins automatically — nothing to add there. Plain
 * Route Handlers (like the billing endpoints, which the client calls with
 * `fetch`) don't get that for free, so this is the equivalent check for
 * those. Not needed on the Auth.js catch-all route or the Stripe webhook —
 * Auth.js has its own CSRF token, and the webhook is authenticated by
 * Stripe's signature instead of same-origin trust.
 */
export function verifySameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return false; // same-origin fetches from browsers always send Origin on state-changing requests
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function extractClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() ?? "unknown";
}

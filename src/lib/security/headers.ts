/**
 * Security Layer — HTTP security headers
 * Applied globally via next.config.ts `headers()` rather than in
 * middleware.ts — keeps the auth+i18n middleware chain (which runs on
 * every request and already does redirect logic) free of header-merging
 * edge cases, since Next.js composes config-level headers with whatever
 * middleware/route handlers return automatically.
 *
 * The CSP here allows 'unsafe-inline' for scripts and styles rather than
 * a strict nonce-based policy — Next.js's own hydration scripts, the
 * inline GA/GTM/Clarity bootstrap snippets in components/analytics, and
 * the JSON-LD blocks all rely on it. A stricter nonce-based CSP is
 * possible but requires threading a per-request nonce through the
 * auth+i18n middleware into every Server Component that renders an inline
 * script — worth doing before a security-sensitive production launch, not
 * before then.
 *
 * IMPORTANT — development mode needs looser rules than production:
 * Next.js's dev server uses `eval()` for Fast Refresh/HMR module
 * execution and an open WebSocket for hot-reload notifications. A CSP
 * without `'unsafe-eval'` in script-src and `ws:`/`wss:` in connect-src
 * silently breaks BOTH of those in dev — every client interaction that
 * depends on a dynamically-executed module (dropdowns, dynamically
 * imported components, etc.) can fail with a generic blocked-script
 * ErrorEvent that's easy to mistake for an application bug. This is
 * Next.js's own documented constraint, not something specific to this
 * app. Neither relaxation applies in production, where dev tooling isn't
 * present and the stricter policy is what actually ships.
 */
export function buildSecurityHeaders() {
  const isProd = process.env.NODE_ENV === "production";

  const csp = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline' ${isProd ? "" : "'unsafe-eval' "}https://www.googletagmanager.com https://www.clarity.ms`,
    "style-src 'self' 'unsafe-inline'",
    // blob: is required — every image tool previews the visitor's file via URL.createObjectURL().
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    `connect-src 'self' ${isProd ? "" : "ws: wss: "}https://www.google-analytics.com https://*.google-analytics.com https://www.clarity.ms https://api.stripe.com`,
    "frame-src 'self' https://js.stripe.com https://checkout.stripe.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isProd ? ["upgrade-insecure-requests"] : []),
  ].join("; ");

  const headers = [
    { key: "Content-Security-Policy", value: csp },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  ];

  if (isProd) {
    headers.push({ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" });
  }

  return headers;
}

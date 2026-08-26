import type { NextAuthConfig } from "next-auth";

/**
 * Auth Layer — Edge-safe subset
 * Middleware runs on the Edge runtime, which can't load Prisma's Neon
 * adapter or bcrypt (both are Node-only). This config carries just enough
 * (secret + pages) for `auth()` to decode the existing JWT cookie and
 * expose `req.auth` — role/id are already embedded in that token from the
 * full config's `jwt` callback, so no DB access is needed here.
 *
 * The full provider list, Prisma adapter, and callbacks live in auth.ts,
 * which extends this config and is imported only from Node.js contexts
 * (route handlers, Server Components, Server Actions).
 */
export const authConfig = {
  pages: { signIn: "/login" },
  providers: [],
  // Required for self-hosted deployments (next start, Docker, etc.) where
  // there's no platform-level host verification the way Vercel provides.
  // Without this, Auth.js rejects every request with UntrustedHost — this
  // isn't a security downgrade, it's the officially documented setting for
  // exactly this deployment shape (see https://errors.authjs.dev#untrustedhost).
  trustHost: true,
} satisfies NextAuthConfig;

import { NextResponse } from "next/server";
import createIntlMiddleware from "next-intl/middleware";
import { auth } from "@/auth-edge";
import { routing } from "@/i18n/routing";

const intlMiddleware = createIntlMiddleware(routing);

const protectedSegments = ["dashboard", "profile", "settings", "admin"];

function stripLocalePrefix(pathname: string): string {
  const [, maybeLocale, ...rest] = pathname.split("/");
  if ((routing.locales as readonly string[]).includes(maybeLocale)) {
    return "/" + rest.join("/");
  }
  return pathname;
}

/**
 * Role System + Internationalization Layer, composed.
 * next-intl resolves the locale/rewrite first; the auth check runs against
 * the locale-stripped path so `/dashboard`, `/en/dashboard`, and
 * `/fr/dashboard` are all recognized as the same protected route.
 */
export default auth((req) => {
  const pathWithoutLocale = stripLocalePrefix(req.nextUrl.pathname);
  const isProtected = protectedSegments.some(
    (segment) => pathWithoutLocale === `/${segment}` || pathWithoutLocale.startsWith(`/${segment}/`),
  );

  if (isProtected && !req.auth) {
    const loginUrl = new URL("/login", req.nextUrl);
    loginUrl.searchParams.set("callbackUrl", req.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return intlMiddleware(req);
});

export const config = {
  // Skip static files, Next internals, and API routes (Auth.js's own
  // /api/auth/* routes must stay reachable while unauthenticated).
  matcher: ["/((?!api|trpc|_next|_vercel|.*\\..*).*)"],
};

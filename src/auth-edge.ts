import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

/**
 * Edge-safe `auth()` — used only by middleware.ts. Decodes the session
 * JWT without touching Prisma/bcrypt. See auth.config.ts for why this is
 * a separate instance from the full one in auth.ts.
 */
export const { auth } = NextAuth(authConfig);

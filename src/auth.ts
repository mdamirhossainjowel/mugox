import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { env } from "@/config/env";
import { prisma } from "@/lib/db/prisma";
import { bootstrapNewUser } from "@/features/auth/bootstrap-user";
import { rateLimit, rateLimitPresets } from "@/lib/security/rate-limit";
import { logger } from "@/lib/logger";
import type { Role } from "@/types/roles";
import { authConfig } from "./auth.config";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

/**
 * Auth Layer — full config (Node.js runtime only)
 * Extends auth.config.ts with the Prisma adapter, all three providers, and
 * the callbacks/events that need DB access. Import this from route
 * handlers, Server Components, and Server Actions — never from
 * middleware.ts (use auth-edge.ts there instead).
 *
 * PrismaAdapter persists users/accounts for OAuth sign-in, but sessions run
 * as JWT — Auth.js requires JWT sessions when a Credentials provider is
 * present (database sessions aren't supported for password-based login).
 * Role is looked up once at sign-in and carried on the token from then on,
 * so every request doesn't need a DB round trip to know who's an admin.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  secret: env.AUTH_SECRET,
  pages: {
    signIn: "/login",
    newUser: "/dashboard",
  },
  providers: [
    ...(env.AUTH_GOOGLE_ID && env.AUTH_GOOGLE_SECRET
      ? [Google({ clientId: env.AUTH_GOOGLE_ID, clientSecret: env.AUTH_GOOGLE_SECRET })]
      : []),
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(raw) {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) return null;

        const { success } = rateLimit(
          `login:${parsed.data.email}`,
          rateLimitPresets.login.limit,
          rateLimitPresets.login.windowMs,
        );
        if (!success) return null;

        let user;
        try {
          user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
        } catch (error) {
          logger.error("Database unreachable during login — denying safely", { error });
          return null; // fails closed: a DB outage should deny login, not crash with an opaque 500
        }
        if (!user?.passwordHash) return null;

        const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!valid) return null;

        return { id: user.id, name: user.name, email: user.email, image: user.image };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) {
        token.id = user.id;
        try {
          const dbUser = await prisma.user.findUnique({ where: { id: user.id }, select: { role: true } });
          token.role = (dbUser?.role ?? "user") as Role;
        } catch (error) {
          logger.error("Could not look up role during sign-in — defaulting to 'user'", { error, userId: user.id });
          token.role = "user";
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = (token.role as Role) ?? "user";
      }
      return session;
    },
  },
  events: {
    async signIn({ user, isNewUser }) {
      if (!user.id) return;
      try {
        await prisma.activityLog.create({
          data: { userId: user.id, action: isNewUser ? "user.registered" : "user.signed_in" },
        });
      } catch (error) {
        logger.warn("Failed to write sign-in activity log", { error, userId: user.id });
      }
      // OAuth new users are created via the Prisma adapter, so this is the
      // only place their default rows get bootstrapped. Credentials
      // registrations bootstrap directly in features/auth/actions.ts since
      // they never pass through adapter.createUser.
      if (isNewUser) {
        await bootstrapNewUser(user.id);
      }
    },
  },
});

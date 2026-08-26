import { prisma } from "@/lib/db/prisma";
import { logger } from "@/lib/logger";

/**
 * Creates the default Subscription/Settings/Notification rows a new user
 * needs. Called from two places — the OAuth new-user path (auth.ts events)
 * and the credentials registration action — since only one of them goes
 * through the Prisma adapter's `createUser` hook.
 */
export async function bootstrapNewUser(userId: string) {
  await Promise.all([
    prisma.subscription.upsert({ where: { userId }, create: { userId }, update: {} }),
    prisma.settings.upsert({ where: { userId }, create: { userId }, update: {} }),
    prisma.notification.create({
      data: {
        userId,
        kind: "success",
        title: "Welcome to MugoX",
        description: "Your account is ready. Explore the dashboard to get started.",
      },
    }),
  ]).catch((error) => logger.error("Failed to bootstrap new user records", { error, userId }));
}

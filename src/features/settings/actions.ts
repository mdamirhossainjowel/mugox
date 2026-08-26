"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/db/prisma";
import { AppError } from "@/lib/errors";
import { logger } from "@/lib/logger";

/** Settings System — persists the notification-preference toggles. */
export async function updateNotificationPreferences(formData: FormData) {
  const session = await auth();
  if (!session?.user) throw new AppError("UNAUTHORIZED", "Sign in required.");

  try {
    await prisma.settings.upsert({
      where: { userId: session.user.id },
      create: {
        userId: session.user.id,
        emailNotifications: formData.get("emailNotifications") === "on",
        productUpdates: formData.get("productUpdates") === "on",
      },
      update: {
        emailNotifications: formData.get("emailNotifications") === "on",
        productUpdates: formData.get("productUpdates") === "on",
      },
    });
  } catch (error) {
    logger.error("Failed to save notification preferences", { error, userId: session.user.id });
    throw new AppError("INTERNAL_ERROR", "Could not save your settings. Try again.");
  }

  revalidatePath("/settings");
}

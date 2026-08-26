"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/db/prisma";
import { AppError } from "@/lib/errors";
import { logger } from "@/lib/logger";

const schema = z.object({
  bio: z.string().max(280).optional(),
  location: z.string().max(80).optional(),
  website: z.string().url().optional().or(z.literal("")),
});

/** Profile — persists the editable profile fields. */
export async function updateProfile(formData: FormData) {
  const session = await auth();
  if (!session?.user) throw new AppError("UNAUTHORIZED", "Sign in required.");

  const parsed = schema.safeParse({
    bio: formData.get("bio") || undefined,
    location: formData.get("location") || undefined,
    website: formData.get("website") || undefined,
  });
  if (!parsed.success) throw new AppError("VALIDATION_ERROR", "Invalid profile details.");

  try {
    await prisma.profile.upsert({
      where: { userId: session.user.id },
      create: { userId: session.user.id, ...parsed.data },
      update: parsed.data,
    });
  } catch (error) {
    logger.error("Failed to save profile", { error, userId: session.user.id });
    throw new AppError("INTERNAL_ERROR", "Could not save your profile. Try again.");
  }

  revalidatePath("/profile");
}

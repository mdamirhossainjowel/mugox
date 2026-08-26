"use server";

import { headers } from "next/headers";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { signIn } from "@/auth";
import { bootstrapNewUser } from "./bootstrap-user";
import { AppError } from "@/lib/errors";
import { logger } from "@/lib/logger";
import { rateLimit, rateLimitPresets } from "@/lib/security/rate-limit";

const registerSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  email: z.string().email(),
  password: z.string().min(8).max(72),
});

export interface RegisterState {
  error?: string;
}

/**
 * Registration path for the Credentials provider. Auth.js's Credentials
 * provider is sign-in only — account creation is the app's responsibility,
 * which is why this lives here rather than in auth.ts.
 */
export async function registerUser(values: z.infer<typeof registerSchema>) {
  const parsed = registerSchema.safeParse(values);
  if (!parsed.success) {
    throw new AppError("VALIDATION_ERROR", "Invalid registration details.");
  }

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const { success } = rateLimit(`register:${ip}`, rateLimitPresets.register.limit, rateLimitPresets.register.windowMs);
  if (!success) {
    throw new AppError("RATE_LIMITED", "Too many accounts created from this network. Try again later.");
  }

  let existing;
  try {
    existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  } catch (error) {
    logger.error("Database unreachable during registration", { error });
    throw new AppError("INTERNAL_ERROR", "Could not reach the database. Try again in a moment.");
  }
  if (existing) {
    throw new AppError("VALIDATION_ERROR", "An account with this email already exists.", { httpStatus: 409 });
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);

  let userId: string;
  try {
    const created = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        passwordHash,
      },
    });
    userId = created.id;
  } catch (error) {
    logger.error("User registration failed", { error });
    throw new AppError("INTERNAL_ERROR", "Could not create your account. Try again.");
  }

  // The account now exists — everything past this point is "nice to have"
  // (welcome notification, activity log, auto-sign-in). None of it should
  // make registration look like it failed to the user if it hiccups; the
  // account is real either way.
  await bootstrapNewUser(userId);

  try {
    await prisma.activityLog.create({ data: { userId, action: "user.registered" } });
  } catch (error) {
    logger.warn("Failed to write registration activity log", { error, userId });
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
  } catch (error) {
    logger.warn("Auto-sign-in after registration failed — account was still created", { error, userId });
  }
}

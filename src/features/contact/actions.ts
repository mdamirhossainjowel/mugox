"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/auth";
import { AppError } from "@/lib/errors";
import { logger } from "@/lib/logger";
import { rateLimit } from "@/lib/security/rate-limit";

const contactSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  subject: z.string().min(1).max(150),
  message: z.string().min(10).max(4000),
});

export type ContactInput = z.infer<typeof contactSchema>;

/**
 * Stores a contact form submission. There's no outbound email service
 * (Resend/SendGrid/etc.) wired into this stack, so this deliberately does
 * NOT claim to "send an email" — it saves the message so it can be read
 * from the database, which is what's actually true. Unlike
 * trackToolEvent's fail-open pattern, this fails CLOSED: the person needs
 * an honest answer about whether their message actually made it.
 */
export async function submitContactMessage(values: ContactInput) {
  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) {
    throw new AppError("VALIDATION_ERROR", "Please check the form for errors.");
  }

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const { success } = rateLimit(`contact:${ip}`, 5, 60 * 60 * 1000); // 5 messages / hour / IP
  if (!success) {
    throw new AppError("RATE_LIMITED", "Too many messages sent recently. Please try again later.");
  }

  const session = await auth().catch(() => null);

  try {
    await prisma.contactMessage.create({
      data: {
        userId: session?.user?.id ?? null,
        name: parsed.data.name,
        email: parsed.data.email,
        subject: parsed.data.subject,
        message: parsed.data.message,
      },
    });
  } catch (error) {
    logger.error("Failed to store contact message", { error });
    throw new AppError("INTERNAL_ERROR", "Could not send your message. Please try again or email us directly.");
  }
}

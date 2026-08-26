"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireRole } from "@/lib/premium";
import { AppError } from "@/lib/errors";
import { ROLES, hasAtLeastRole, type Role } from "@/types/roles";

const roleSchema = z.enum(ROLES);

/**
 * Role System — admin write path
 * Any admin can view the user list, but only a super_admin can grant
 * admin/super_admin — an admin promoting themselves (or anyone) to their
 * own ceiling or higher is exactly the privilege-escalation path this
 * guards against.
 */
export async function updateUserRole(formData: FormData) {
  const actor = await requireRole("admin");

  const userId = formData.get("userId");
  const nextRole = roleSchema.safeParse(formData.get("role"));
  if (typeof userId !== "string" || !nextRole.success) {
    throw new AppError("VALIDATION_ERROR", "Invalid role update.");
  }

  const escalating = nextRole.data === "admin" || nextRole.data === "super_admin";
  if (escalating && !hasAtLeastRole(actor.user.role, "super_admin")) {
    throw new AppError("FORBIDDEN", "Only a super admin can grant admin access.");
  }

  await prisma.user.update({ where: { id: userId }, data: { role: nextRole.data as Role } });
  await prisma.activityLog.create({
    data: {
      userId: actor.user.id,
      action: "admin.user_role_updated",
      metadata: { targetUserId: userId, newRole: nextRole.data },
    },
  });

  revalidatePath("/admin/users");
}

export async function toggleLanguageEnabled(formData: FormData) {
  const actor = await requireRole("admin");

  const code = formData.get("code");
  if (typeof code !== "string") throw new AppError("VALIDATION_ERROR", "Invalid language code.");

  const language = await prisma.language.findUnique({ where: { code } });
  if (!language) throw new AppError("NOT_FOUND", "Unknown language.");

  await prisma.language.update({ where: { code }, data: { enabled: !language.enabled } });
  await prisma.activityLog.create({
    data: { userId: actor.user.id, action: "admin.language_toggled", metadata: { code, enabled: !language.enabled } },
  });

  revalidatePath("/admin/languages");
}

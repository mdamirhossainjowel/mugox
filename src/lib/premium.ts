import { auth } from "@/auth";
import { prisma } from "@/lib/db/prisma";
import { hasAtLeastRole, type Role } from "@/types/roles";
import type { Plan } from "@/types/subscription";
import { AppError } from "@/lib/errors";

const PLAN_RANK: Record<Plan, number> = { free: 0, pro: 1, team: 2, enterprise: 3 };

/** True if `plan` meets or exceeds `required` in the plan hierarchy. */
export function hasAtLeastPlan(plan: Plan, required: Plan): boolean {
  return PLAN_RANK[plan] >= PLAN_RANK[required];
}

/**
 * Premium Middleware — server-side gate for a route handler or server
 * action. Throws AppError("PREMIUM_REQUIRED") if the current session's
 * plan doesn't meet `required`, so callers can catch AppError and render
 * an upgrade prompt without a generic 500.
 */
export async function requirePlan(required: Plan) {
  const session = await auth();
  if (!session?.user) throw new AppError("UNAUTHORIZED", "Sign in required.");

  const subscription = await prisma.subscription.findUnique({ where: { userId: session.user.id } });
  const plan = subscription?.plan ?? "free";

  if (!hasAtLeastPlan(plan, required)) {
    throw new AppError("PREMIUM_REQUIRED", `This feature requires the ${required} plan or higher.`);
  }

  return { session, plan };
}

/** Role-equivalent guard for admin-only routes/actions. */
export async function requireRole(required: Role) {
  const session = await auth();
  if (!session?.user) throw new AppError("UNAUTHORIZED", "Sign in required.");
  if (!hasAtLeastRole(session.user.role, required)) {
    throw new AppError("FORBIDDEN", "You don't have permission to do that.");
  }
  return session;
}

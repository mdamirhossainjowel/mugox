/**
 * Role System
 * Central role hierarchy. Auth (Milestone 2) will attach one of these to
 * the session; premium gating and admin routes both branch on this enum
 * rather than ad-hoc boolean flags scattered through the codebase.
 */

export const ROLES = ["guest", "user", "premium", "admin", "super_admin"] as const;
export type Role = (typeof ROLES)[number];

const ROLE_RANK: Record<Role, number> = {
  guest: 0,
  user: 1,
  premium: 2,
  admin: 3,
  super_admin: 4,
};

/** True if `role` meets or exceeds `required` in the hierarchy. */
export function hasAtLeastRole(role: Role, required: Role): boolean {
  return ROLE_RANK[role] >= ROLE_RANK[required];
}

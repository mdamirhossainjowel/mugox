import { auth } from "@/auth";
import { prisma } from "@/lib/db/prisma";
import { logger } from "@/lib/logger";
import { hasAtLeastRole, ROLES } from "@/types/roles";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { updateUserRole } from "@/features/admin/actions";

const roleBadgeVariant = (role: string) =>
  role === "admin" || role === "super_admin" ? ("premium" as const) : ("outline" as const);

function fetchUsers() {
  return prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    select: { id: true, name: true, email: true, role: true, createdAt: true, subscription: { select: { plan: true } } },
  });
}

export default async function AdminUsersPage() {
  const session = await auth();
  const canGrantAdmin = hasAtLeastRole(session!.user.role, "super_admin");

  let users: Awaited<ReturnType<typeof fetchUsers>> = [];
  try {
    users = await fetchUsers();
  } catch (error) {
    logger.error("Could not load admin user list", { error });
  }

  return (
    <Card className="overflow-hidden">
      <table className="w-full text-sm">
        <thead className="border-b border-border bg-surface-raised/50 text-left text-ink-muted">
          <tr>
            <th className="px-4 py-3 font-medium">User</th>
            <th className="px-4 py-3 font-medium">Plan</th>
            <th className="px-4 py-3 font-medium">Role</th>
            <th className="px-4 py-3 font-medium">Joined</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {users.map((user) => (
            <tr key={user.id}>
              <td className="px-4 py-3">
                <p className="font-medium text-ink">{user.name ?? "Unnamed"}</p>
                <p className="text-ink-faint">{user.email}</p>
              </td>
              <td className="px-4 py-3 capitalize text-ink-muted">{user.subscription?.plan ?? "free"}</td>
              <td className="px-4 py-3">
                {canGrantAdmin ? (
                  <form action={updateUserRole} className="flex items-center gap-2">
                    <input type="hidden" name="userId" value={user.id} />
                    <select
                      name="role"
                      defaultValue={user.role}
                      className="rounded-md border border-border bg-surface px-2 py-1 text-xs text-ink"
                    >
                      {ROLES.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                    <button type="submit" className="text-xs text-accent hover:underline">
                      Save
                    </button>
                  </form>
                ) : (
                  <Badge variant={roleBadgeVariant(user.role)} className="capitalize">
                    {user.role}
                  </Badge>
                )}
              </td>
              <td className="px-4 py-3 text-ink-faint">{user.createdAt.toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

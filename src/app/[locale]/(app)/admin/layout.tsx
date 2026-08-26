import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { auth } from "@/auth";
import { hasAtLeastRole } from "@/types/roles";
import { AdminTabs } from "@/components/layout/admin-tabs";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  // Middleware already gates /admin/* to authenticated users; this is the
  // role check, which middleware (Edge, no DB) intentionally can't do —
  // see auth.config.ts. Anyone below "admin" bounces to the dashboard
  // rather than seeing a 403, so the nav doesn't dead-end non-admins.
  if (!session?.user || !hasAtLeastRole(session.user.role, "admin")) {
    redirect("/dashboard");
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 rounded-lg border border-premium/30 bg-premium/10 px-4 py-2.5 text-sm text-premium">
        <ShieldAlert className="size-4" />
        Admin area — changes here affect real user accounts.
      </div>
      <AdminTabs />
      {children}
    </div>
  );
}

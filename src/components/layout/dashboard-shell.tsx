import { DashboardSidebar } from "./dashboard-sidebar";
import { DashboardHeader } from "./dashboard-header";
import { TransitionProvider } from "@/providers/transition-provider";
import type { Session } from "next-auth";
import type { Plan } from "@/types/subscription";

export function DashboardShell({
  children,
  user,
  plan,
}: {
  children: React.ReactNode;
  user: Session["user"];
  plan: Plan;
}) {
  return (
    <div className="flex min-h-svh">
      <DashboardSidebar user={user} plan={plan} />
      <div className="flex flex-1 flex-col">
        <DashboardHeader user={user} plan={plan} />
        <main className="flex-1 p-6">
          <TransitionProvider>{children}</TransitionProvider>
        </main>
      </div>
    </div>
  );
}

import { LayoutGrid, Bell, Activity } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/db/prisma";
import { logger } from "@/lib/logger";
import { EmptyState } from "@/components/shared/empty-state";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function DashboardPage() {
  const session = await auth();
  const userId = session!.user.id;

  let subscription: Awaited<ReturnType<typeof prisma.subscription.findUnique>> = null;
  let notifications: Awaited<ReturnType<typeof prisma.notification.findMany>> = [];
  let activityCount = 0;

  try {
    [subscription, notifications, activityCount] = await Promise.all([
      prisma.subscription.findUnique({ where: { userId } }),
      prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 5 }),
      prisma.activityLog.count({ where: { userId } }),
    ]);
  } catch (error) {
    // Show the dashboard shell with empty/default data rather than a
    // crashed page — a DB hiccup shouldn't be worse than "nothing to show yet."
    logger.error("Could not load dashboard data", { error, userId });
  }

  const metrics = [
    { label: "Plan", value: subscription?.plan ?? "free" },
    { label: "Unread notifications", value: notifications.filter((n) => !n.read).length },
    { label: "Activity events logged", value: activityCount },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {metrics.map((metric) => (
          <Card key={metric.label}>
            <CardHeader>
              <CardDescription>{metric.label}</CardDescription>
              <CardTitle className="text-2xl capitalize">{metric.value}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon={LayoutGrid}
          title="Nothing here yet"
          description="Your first tool runs and notifications will show up in this space."
        />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Bell className="size-4" /> Recent notifications
            </CardTitle>
          </CardHeader>
          <ul className="divide-y divide-border">
            {notifications.map((n) => (
              <li key={n.id} className="flex items-start gap-3 px-6 py-3">
                <Activity className="mt-0.5 size-4 shrink-0 text-ink-faint" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">{n.title}</p>
                  {n.description && <p className="text-sm text-ink-muted">{n.description}</p>}
                </div>
                {!n.read && <Badge className="ml-auto shrink-0">New</Badge>}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

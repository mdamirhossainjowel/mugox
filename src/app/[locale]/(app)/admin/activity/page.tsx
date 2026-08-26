import { prisma } from "@/lib/db/prisma";
import { logger } from "@/lib/logger";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { Activity } from "lucide-react";

function fetchActivity() {
  return prisma.activityLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { user: { select: { name: true, email: true } } },
  });
}

export default async function AdminActivityPage() {
  let events: Awaited<ReturnType<typeof fetchActivity>> = [];
  try {
    events = await fetchActivity();
  } catch (error) {
    logger.error("Could not load activity log", { error });
  }

  if (events.length === 0) {
    return <EmptyState icon={Activity} title="No activity yet" description="Sign-ins, registrations, and admin actions will appear here." />;
  }

  return (
    <Card className="overflow-hidden">
      <ul className="divide-y divide-border">
        {events.map((event) => (
          <li key={event.id} className="flex items-start gap-3 px-4 py-3 text-sm">
            <Activity className="mt-0.5 size-4 shrink-0 text-ink-faint" />
            <div className="min-w-0 flex-1">
              <p className="text-ink">
                <span className="font-mono text-xs text-accent">{event.action}</span>{" "}
                {event.user && <span className="text-ink-muted">— {event.user.name ?? event.user.email}</span>}
              </p>
              <p className="text-xs text-ink-faint">{event.createdAt.toLocaleString()}</p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

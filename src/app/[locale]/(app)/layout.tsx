import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db/prisma";
import { siteConfig } from "@/config/site.config";
import { logger } from "@/lib/logger";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import type { Plan } from "@/types/subscription";

// Applies to every page under (app) — dashboard, profile, settings, admin/* —
// since none of them define their own metadata. These are private,
// per-user pages with nothing useful for search engines to index.
export const metadata: Metadata = {
  title: { absolute: `Dashboard — ${siteConfig.name}` },
  robots: { index: false, follow: false },
};

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  // Belt-and-suspenders: middleware already redirects unauthenticated
  // requests, this is the server-side check for direct/edge-cache edge cases.
  if (!session?.user) redirect("/login");

  let plan: Plan = "free";
  try {
    const subscription = await prisma.subscription.findUnique({ where: { userId: session.user.id } });
    plan = subscription?.plan ?? "free";
  } catch (error) {
    // A DB hiccup shouldn't lock every signed-in user out of their
    // dashboard — degrade to "free" display rather than crashing the
    // entire authenticated area. Actual plan enforcement for gated
    // actions (billing, admin) checks the database directly and fails
    // closed there, where it matters — this is just what the shell shows.
    logger.error("Could not look up subscription for dashboard shell — defaulting to 'free'", {
      error,
      userId: session.user.id,
    });
  }

  return (
    <DashboardShell user={session.user} plan={plan}>
      {children}
    </DashboardShell>
  );
}

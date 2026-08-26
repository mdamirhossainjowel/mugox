import type { Session } from "next-auth";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { TransitionProvider } from "@/providers/transition-provider";

export function MarketingShell({
  children,
  user,
}: {
  children: React.ReactNode;
  user?: Session["user"];
}) {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader user={user} />
      <main className="flex-1">
        <TransitionProvider>{children}</TransitionProvider>
      </main>
      <SiteFooter />
    </div>
  );
}

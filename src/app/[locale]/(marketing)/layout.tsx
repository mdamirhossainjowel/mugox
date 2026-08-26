import { auth } from "@/auth";
import { MarketingShell } from "@/components/layout/marketing-shell";

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  return <MarketingShell user={session?.user}>{children}</MarketingShell>;
}

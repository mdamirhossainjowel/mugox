import { auth } from "@/auth";
import { prisma } from "@/lib/db/prisma";
import { logger } from "@/lib/logger";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { updateNotificationPreferences } from "@/features/settings/actions";

export default async function SettingsPage() {
  const session = await auth();

  let settings: Awaited<ReturnType<typeof prisma.settings.findUnique>> = null;
  try {
    settings = await prisma.settings.findUnique({ where: { userId: session!.user.id } });
  } catch (error) {
    logger.error("Could not load settings — showing defaults", { error, userId: session!.user.id });
  }

  return (
    <div className="max-w-lg">
      <Card>
        <CardHeader>
          <CardTitle>Settings</CardTitle>
          <CardDescription>Notification preferences, persisted to your account.</CardDescription>
        </CardHeader>
        <form action={updateNotificationPreferences}>
          <CardContent className="space-y-4">
            <label className="flex items-center justify-between gap-4">
              <span>
                <p className="text-sm font-medium text-ink">Email notifications</p>
                <p className="text-sm text-ink-muted">Product updates and account alerts.</p>
              </span>
              <input
                type="checkbox"
                name="emailNotifications"
                defaultChecked={settings?.emailNotifications ?? true}
                className="size-4 rounded border-border-strong accent-[var(--color-accent)]"
              />
            </label>
            <Separator />
            <label className="flex items-center justify-between gap-4">
              <span>
                <p className="text-sm font-medium text-ink">Product updates</p>
                <p className="text-sm text-ink-muted">Occasional email about new features.</p>
              </span>
              <input
                type="checkbox"
                name="productUpdates"
                defaultChecked={settings?.productUpdates ?? true}
                className="size-4 rounded border-border-strong accent-[var(--color-accent)]"
              />
            </label>
            <Separator />
            <div>
              <p className="text-sm font-medium text-ink">Language</p>
              <p className="text-sm text-ink-muted">Use the globe icon in the header to change locale.</p>
            </div>
            <div>
              <p className="text-sm font-medium text-ink">Theme</p>
              <p className="text-sm text-ink-muted">Use the palette icon in the header to change theme.</p>
            </div>
          </CardContent>
          <div className="px-6 pb-6">
            <Button type="submit">Save changes</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

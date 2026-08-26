import { auth } from "@/auth";
import { prisma } from "@/lib/db/prisma";
import { logger } from "@/lib/logger";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { updateProfile } from "@/features/profile/actions";

export default async function ProfilePage() {
  const session = await auth();
  const user = session!.user;

  let profile: Awaited<ReturnType<typeof prisma.profile.findUnique>> = null;
  try {
    profile = await prisma.profile.findUnique({ where: { userId: user.id } });
  } catch (error) {
    logger.error("Could not load profile data — showing an empty form", { error, userId: user.id });
  }

  return (
    <div className="max-w-lg space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent-2 text-xl font-semibold text-accent-ink">
              {(user.name ?? user.email ?? "?").slice(0, 1).toUpperCase()}
            </div>
            <div>
              <CardTitle>{user.name ?? "Unnamed"}</CardTitle>
              <CardDescription>{user.email}</CardDescription>
              <Badge variant="outline" className="mt-2 capitalize">
                {user.role}
              </Badge>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Edit profile</CardTitle>
          <CardDescription>Visible on your MugoX profile once public profiles ship.</CardDescription>
        </CardHeader>
        <form action={updateProfile}>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="bio">Bio</Label>
              <Input id="bio" name="bio" maxLength={280} defaultValue={profile?.bio ?? ""} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="location">Location</Label>
              <Input id="location" name="location" maxLength={80} defaultValue={profile?.location ?? ""} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="website">Website</Label>
              <Input id="website" name="website" type="url" defaultValue={profile?.website ?? ""} />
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

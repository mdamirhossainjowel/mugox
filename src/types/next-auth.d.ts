import type { Role } from "@/types/roles";

/**
 * Module augmentation — adds `id` and `role` to the session/JWT shapes so
 * `session.user.role` is typed everywhere without a cast.
 */
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: Role;
  }
}

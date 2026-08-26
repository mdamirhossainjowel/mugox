import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

/**
 * Locale-aware wrappers around next/link and next/navigation. Import these
 * instead of the Next.js originals anywhere a link or redirect needs to
 * respect the current locale.
 */
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);

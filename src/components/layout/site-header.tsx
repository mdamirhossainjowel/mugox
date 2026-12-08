import { useTranslations } from "next-intl";
import type { Session } from "next-auth";
import { marketingNav } from "@/config/nav.config";
import { Link } from "@/i18n/navigation";
import { NavLink } from "@/components/shared/nav-link";
import { LogoHover } from "@/components/brand/logo-hover";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";
import { SiteHeaderAuth } from "./site-header-auth";

export function SiteHeader({ user }: { user?: Session["user"] }) {
  const t = useTranslations();

  return (
    <header className="sticky top-0 z-40 w-full">
      <div className="mx-auto mt-4 max-w-6xl px-4">
        <div className="glass-panel flex h-16 items-center justify-between rounded-2xl px-4 shadow-ambient">
          <Link href="/" aria-label="MugoX home" className="inline-flex items-center gap-2.5">
            <LogoHover size={26} />
            <span className="font-display text-[17px] font-semibold tracking-tight text-ink">MugoX</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {marketingNav.map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                external={"external" in item ? item.external : false}
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
              >
                {t(item.labelKey)}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <LocaleSwitcher />
            <ThemeToggle />
            <SiteHeaderAuth user={user} />
          </div>
        </div>
      </div>
    </header>
  );
}

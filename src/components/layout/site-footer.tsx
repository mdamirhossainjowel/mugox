import { useTranslations } from "next-intl";
import { footerNav } from "@/config/nav.config";
import { siteConfig } from "@/config/site.config";
import { NavLink } from "@/components/shared/nav-link";
import { Logo } from "@/components/shared/logo";
import { Separator } from "@/components/ui/separator";

export function SiteFooter() {
  const t = useTranslations();
  const year = new Date().getFullYear();

  const columns: { titleKey: string; items: typeof footerNav.product }[] = [
    { titleKey: "footer.product", items: footerNav.product },
    { titleKey: "footer.company", items: footerNav.company },
    { titleKey: "footer.legal", items: footerNav.legal },
  ];

  return (
    <footer className="mt-32 border-t border-border">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-5">
          <div className="col-span-2">
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-ink-muted">{siteConfig.tagline}</p>
          </div>
          {columns.map((col) => (
            <div key={col.titleKey}>
              <h3 className="text-sm font-medium text-ink">{t(col.titleKey)}</h3>
              <ul className="mt-4 space-y-3">
                {col.items.map((item) => (
                  <li key={item.href}>
                    <NavLink href={item.href} external={"external" in item ? item.external : false} className="text-sm text-ink-muted transition-colors hover:text-ink">
                      {t(item.labelKey)}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <Separator className="my-10" />
        <p className="text-xs text-ink-faint">
          © {year} {siteConfig.legalName}. {t("footer.rights")}
        </p>
      </div>
    </footer>
  );
}

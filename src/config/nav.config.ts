/**
 * Config System — navigation
 * Nav structure is data, not JSX. New marketing/app pages register a route
 * here; no component needs to change to reflect it.
 */

export interface NavItem {
  labelKey: string;
  href: string;
}

export const marketingNav: NavItem[] = [
  { labelKey: "nav.tools", href: "/tools" },
  { labelKey: "nav.learn", href: "/learn" },
  { labelKey: "nav.marketplace", href: "/marketplace" },
  { labelKey: "nav.blog", href: "/blog" },
  { labelKey: "nav.docs", href: "/docs" },
  { labelKey: "nav.about", href: "/about" },
  { labelKey: "nav.contact", href: "/contact" },
];

export const footerNav = {
  product: [
    { labelKey: "nav.tools", href: "/tools" },
    { labelKey: "nav.learn", href: "/learn" },
    { labelKey: "nav.marketplace", href: "/marketplace" },
    { labelKey: "nav.pricing", href: "/pricing" },
  ],
  company: [
    { labelKey: "nav.blog", href: "/blog" },
    { labelKey: "nav.docs", href: "/docs" },
    { labelKey: "nav.about", href: "/about" },
    { labelKey: "nav.contact", href: "/contact" },
  ],
  legal: [
    { labelKey: "nav.privacy", href: "/privacy" },
    { labelKey: "nav.terms", href: "/terms" },
    { labelKey: "nav.disclaimer", href: "/disclaimer" },
  ],
} satisfies Record<string, NavItem[]>;

export const dashboardNav: NavItem[] = [
  { labelKey: "dashboard.overview", href: "/dashboard" },
  { labelKey: "dashboard.profile", href: "/profile" },
  { labelKey: "dashboard.settings", href: "/settings" },
];

export const adminNav: NavItem[] = [
  { labelKey: "admin.users", href: "/admin/users" },
  { labelKey: "admin.activity", href: "/admin/activity" },
  { labelKey: "admin.languages", href: "/admin/languages" },
];

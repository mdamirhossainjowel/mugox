/**
 * Config System — navigation
 * Nav structure is data, not JSX. New marketing/app pages register a route
 * here; no component needs to change to reflect it.
 */

import { LEARN_URL, TRADE_URL } from "./external-links.config";

export interface NavItem {
  labelKey: string;
  href: string;
  /** True for links that leave this site (own subdomains) — rendered as a plain <a>. */
  external?: boolean;
}

export const marketingNav: NavItem[] = [
  { labelKey: "nav.tools", href: "/tools" },
  { labelKey: "nav.learn", href: LEARN_URL, external: true },
  { labelKey: "nav.marketplace", href: TRADE_URL, external: true },
  { labelKey: "nav.blog", href: "/blog" },
  { labelKey: "nav.about", href: "/about" },
  { labelKey: "nav.contact", href: "/contact" },
];

export const footerNav = {
  product: [
    { labelKey: "nav.tools", href: "/tools" },
    { labelKey: "nav.learn", href: LEARN_URL, external: true },
    { labelKey: "nav.marketplace", href: TRADE_URL, external: true },
    { labelKey: "nav.pricing", href: "/pricing" },
  ],
  company: [
    { labelKey: "nav.blog", href: "/blog" },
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

/**
 * Config System — site identity
 * The single source of truth for brand strings used across metadata, SEO,
 * schema.org, and the UI. Change the brand here, not in fifty components.
 */
import { env } from "./env";

export const siteConfig = {
  name: env.NEXT_PUBLIC_SITE_NAME,
  legalName: "MugoX",
  url: env.NEXT_PUBLIC_SITE_URL,
  tagline: "One platform. Infinite tools.",
  description:
    "MugoX is a premium platform for fast, focused, browser-based tools — built to scale to thousands of tools without ever changing shape.",
  ogImage: "/og-image.png",
  social: {
    twitter: "@mugox",
    github: "https://github.com/mugox",
  },
  supportEmail: "mymugox@gmail.com",
} as const;

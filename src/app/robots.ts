import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site.config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Signed-in-only and API surfaces — nothing here is meant to be
        // indexed, and several return different content per user anyway.
        // login/register stay crawlable: they're public entry points, not
        // private data.
        disallow: ["/dashboard", "/*/dashboard", "/profile", "/*/profile", "/settings", "/*/settings", "/admin", "/*/admin", "/api/"],
      },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}

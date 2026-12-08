import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { buildSecurityHeaders } from "./src/lib/security/headers";
import { LEARN_URL, TRADE_URL } from "./src/config/external-links.config";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  // Learn and Marketplace are separate sites now. Old /learn and /marketplace
  // URLs (any locale prefix) forward there so no link or bookmark 404s.
  async redirects() {
    const locales = "es|fr|de|pt|ar|hi|zh|ja|ko|ru|bn|id|it|tr|vi";
    return [
      { source: `/:locale(${locales})?/learn`, destination: LEARN_URL, permanent: true },
      { source: `/:locale(${locales})?/marketplace`, destination: TRADE_URL, permanent: true },
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: buildSecurityHeaders() }];
  },
};

export default withNextIntl(nextConfig);

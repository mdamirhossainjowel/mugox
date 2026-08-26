import Script from "next/script";
import { env } from "@/config/env";
import { getFeatureFlags } from "@/config/feature-flags.config";

/**
 * Analytics Layer
 * Each provider is a no-op unless its env var is set, so the foundation
 * ships with zero third-party requests until real IDs are configured.
 * `strategy="afterInteractive"` keeps these off the critical render path.
 */
export function Analytics() {
  const { adsEnabled } = getFeatureFlags();

  return (
    <>
      {env.NEXT_PUBLIC_GA_ID && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${env.NEXT_PUBLIC_GA_ID}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${env.NEXT_PUBLIC_GA_ID}');`}
          </Script>
        </>
      )}
      {env.NEXT_PUBLIC_GTM_ID && (
        <Script id="gtm-init" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});
            var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';
            j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
          })(window,document,'script','dataLayer','${env.NEXT_PUBLIC_GTM_ID}');`}
        </Script>
      )}
      {env.NEXT_PUBLIC_CLARITY_ID && (
        <Script id="clarity-init" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
            t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
            y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
          })(window, document, "clarity", "script", "${env.NEXT_PUBLIC_CLARITY_ID}");`}
        </Script>
      )}
      {adsEnabled && env.NEXT_PUBLIC_ADSENSE_CLIENT_ID && (
        <Script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${env.NEXT_PUBLIC_ADSENSE_CLIENT_ID}`}
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      )}
    </>
  );
}

/**
 * Custom Event Tracking — thin wrapper so feature code calls one function
 * regardless of which analytics providers are actually configured.
 */
export function trackEvent(name: string, properties?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  const w = window as unknown as { gtag?: (...args: unknown[]) => void; dataLayer?: unknown[] };
  w.gtag?.("event", name, properties);
  w.dataLayer?.push({ event: name, ...properties });
}

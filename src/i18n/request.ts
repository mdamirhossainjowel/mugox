import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { routing } from "./routing";
import en from "../messages/en.json";

/**
 * Deep-merges English messages under any locale's messages so a key that
 * hasn't been translated yet (e.g. a tool added before its translation
 * pass lands) falls back to English instead of throwing / rendering the
 * raw key path. English itself is always complete, so this is a no-op
 * for locale === "en".
 */
function withEnglishFallback(messages: Record<string, unknown>): Record<string, unknown> {
  const merge = (base: Record<string, unknown>, override: Record<string, unknown>): Record<string, unknown> => {
    const out: Record<string, unknown> = { ...base };
    for (const key of Object.keys(override)) {
      const overrideVal = override[key];
      const baseVal = out[key];
      if (
        overrideVal &&
        baseVal &&
        typeof overrideVal === "object" &&
        typeof baseVal === "object" &&
        !Array.isArray(overrideVal) &&
        !Array.isArray(baseVal)
      ) {
        out[key] = merge(baseVal as Record<string, unknown>, overrideVal as Record<string, unknown>);
      } else {
        out[key] = overrideVal;
      }
    }
    return out;
  };
  return merge(en as Record<string, unknown>, messages);
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const localeMessages = (await import(`../messages/${locale}.json`)).default;

  return {
    locale,
    messages: locale === "en" ? localeMessages : withEnglishFallback(localeMessages),
    onError(error) {
      // Missing-key errors are expected mid-rollout (fallback above already
      // handles them) — don't spam server logs for that specific case.
      if (error.code !== "MISSING_MESSAGE") console.error(error);
    },
    getMessageFallback({ key }) {
      return key;
    },
  };
});

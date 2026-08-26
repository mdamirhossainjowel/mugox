import { defineRouting } from "next-intl/routing";

/**
 * Internationalization Layer — routing
 * Locale list lives in exactly one place. Adding a language later is one
 * entry here plus one messages/<locale>.json file — no route restructuring.
 *
 * Coverage: the brief's original 5 (en/bn/zh/ja/ko) plus the world's other
 * most widely-used languages by native + second-language speakers
 * (es/fr/de/pt/ar/hi/ru/id/it/tr/vi), so the platform reads as globally
 * built rather than regionally limited.
 */
export const routing = defineRouting({
  locales: [
    "en", // English
    "es", // Spanish
    "fr", // French
    "de", // German
    "pt", // Portuguese
    "ar", // Arabic (RTL)
    "hi", // Hindi
    "zh", // Chinese (Simplified)
    "ja", // Japanese
    "ko", // Korean
    "ru", // Russian
    "bn", // Bengali
    "id", // Indonesian
    "it", // Italian
    "tr", // Turkish
    "vi", // Vietnamese
  ],
  defaultLocale: "en",
  localePrefix: "as-needed",
});

export type AppLocale = (typeof routing.locales)[number];

export const rtlLocales: readonly string[] = ["ar"];

export function isRtlLocale(locale: string): boolean {
  return rtlLocales.includes(locale);
}

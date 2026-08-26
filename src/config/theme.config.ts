/**
 * Config System — themes
 * The list next-themes and the theme switcher both read from. Adding a
 * theme means adding a CSS block in globals.css and one entry here.
 */

export const themes = ["light", "dark", "premium", "glass", "ocean", "cyber"] as const;
export type ThemeName = (typeof themes)[number];

export const themeMeta: Record<ThemeName, { labelKey: string }> = {
  light: { labelKey: "theme.light" },
  dark: { labelKey: "theme.dark" },
  premium: { labelKey: "theme.premium" },
  glass: { labelKey: "theme.glass" },
  ocean: { labelKey: "theme.ocean" },
  cyber: { labelKey: "theme.cyber" },
};

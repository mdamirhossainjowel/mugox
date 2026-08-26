"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { themes } from "@/config/theme.config";

/**
 * Theme System
 * Wraps next-themes with the MugoX theme list and `data-theme` attribute
 * (matches the selectors in globals.css). `enableSystem` resolves "system"
 * to light/dark automatically; anti-FOUC is handled by next-themes injecting
 * a blocking script before hydration.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="data-theme"
      defaultTheme="system"
      enableSystem
      themes={[...themes]}
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}

"use client";

import * as React from "react";
import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "./theme-provider";
import { QueryProvider } from "./query-provider";
import { NotificationProvider } from "./notification-provider";
import { MotionProvider } from "./motion-provider";

/**
 * Composition root for every client-side provider. app/[locale]/layout.tsx
 * mounts this once; new providers get added here and nowhere else.
 */
export function RootProvider({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ThemeProvider>
        <MotionProvider>
          <QueryProvider>
            <NotificationProvider>{children}</NotificationProvider>
          </QueryProvider>
        </MotionProvider>
      </ThemeProvider>
    </SessionProvider>
  );
}

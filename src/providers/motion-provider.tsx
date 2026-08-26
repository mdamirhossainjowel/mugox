"use client";

import * as React from "react";
import { MotionConfig } from "framer-motion";

/**
 * Brand Motion System — global motion policy
 * `reducedMotion="user"` is the single most important line in this whole
 * system: Framer Motion automatically disables transform/layout animation
 * for every component in the tree when the OS-level "reduce motion"
 * preference is on, without every individual component needing its own
 * check. Opening-sequence.tsx and hero-parallax-logo.tsx still add their
 * own explicit checks on top, because those two are elaborate enough that
 * "instant" isn't the same as "graceful" — everything else just goes still.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

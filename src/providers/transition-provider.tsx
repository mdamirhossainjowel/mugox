"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { easePremium } from "@/lib/motion";

/**
 * Brand Motion System — page transitions
 * A restrained shared cross-fade + tiny rise between route changes, keyed
 * on pathname so AnimatePresence knows when to run the exit/enter pair.
 * Deliberately subtle (8px, 200ms) — this is chrome around the content,
 * not a moment that should call attention to itself.
 */
export function TransitionProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.2, ease: easePremium }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

"use client";

import * as React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { springs } from "@/lib/motion";

/**
 * Brand Motion System — navbar logo hover
 * "Never distract the user" — pointer-hover blooms a soft glow behind the
 * mark and lifts it a couple of px. Everything returns smoothly on
 * pointer-leave via the same spring.
 */
export function LogoHover({ size = 32, className }: { size?: number; className?: string }) {
  const [hovered, setHovered] = React.useState(false);

  return (
    <motion.div
      className={className}
      style={{ position: "relative", display: "inline-flex" }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      animate={{ y: hovered ? -1 : 0 }}
      transition={springs.soft}
    >
      <motion.div
        aria-hidden
        style={{
          position: "absolute",
          inset: "-40%",
          borderRadius: "9999px",
          background: "radial-gradient(circle, color-mix(in oklab, var(--color-accent) 45%, transparent), transparent 70%)",
          filter: "blur(10px)",
          zIndex: -1,
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: hovered ? 1 : 0 }}
        transition={springs.soft}
      />
      <Image src="/brand/mx-logo.png" alt="" width={553} height={392} style={{ height: size, width: "auto" }} priority unoptimized />
    </motion.div>
  );
}

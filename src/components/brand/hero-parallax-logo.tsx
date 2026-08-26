"use client";

import * as React from "react";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { premiumReveal } from "@/lib/motion";

/**
 * Brand Motion System — hero parallax
 * "Apple Vision Pro style" — very subtle depth, max ~5° tilt, a soft
 * lighting highlight that tracks the cursor. Uses the real brand logo
 * asset (see logo-hover.tsx for why it's a raster image, not the earlier
 * hand-drawn SVG) — the tilt/lighting effect works the same either way
 * since it's applied to the whole mark as a unit.
 */
const MAX_TILT_DEG = 5;

export function HeroParallaxLogo({ size = 280, className }: { size?: number; className?: string }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [reducedMotion, setReducedMotion] = React.useState(false);

  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);
  const springX = useSpring(pointerX, { stiffness: 150, damping: 20 });
  const springY = useSpring(pointerY, { stiffness: 150, damping: 20 });

  const rotateX = useTransform(springY, [0, 1], [MAX_TILT_DEG, -MAX_TILT_DEG]);
  const rotateY = useTransform(springX, [0, 1], [-MAX_TILT_DEG, MAX_TILT_DEG]);
  const glowX = useTransform(springX, [0, 1], ["20%", "80%"]);
  const glowY = useTransform(springY, [0, 1], ["20%", "80%"]);

  React.useEffect(() => {
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (reducedMotion) return;
    const bounds = ref.current?.getBoundingClientRect();
    if (!bounds) return;
    pointerX.set((event.clientX - bounds.left) / bounds.width);
    pointerY.set((event.clientY - bounds.top) / bounds.height);
  }

  function handlePointerLeave() {
    pointerX.set(0.5);
    pointerY.set(0.5);
  }

  return (
    <motion.div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      variants={premiumReveal}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true }}
      className={className}
      style={{ perspective: 800 }}
    >
      <motion.div
        style={{
          position: "relative",
          rotateX: reducedMotion ? 0 : rotateX,
          rotateY: reducedMotion ? 0 : rotateY,
          transformStyle: "preserve-3d",
        }}
      >
        {!reducedMotion && (
          <motion.div
            aria-hidden
            style={{
              position: "absolute",
              inset: "-20%",
              background: `radial-gradient(circle at ${glowX} ${glowY}, color-mix(in oklab, var(--color-accent-2) 35%, transparent), transparent 60%)`,
              filter: "blur(24px)",
              zIndex: -1,
            }}
          />
        )}
        <Image src="/brand/mx-logo.png" alt="" width={553} height={392} style={{ width: size, height: "auto" }} priority unoptimized />
      </motion.div>
    </motion.div>
  );
}

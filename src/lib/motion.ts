import type { Transition, Variants } from "framer-motion";

/**
 * Brand Motion System
 * Every animation in the app pulls its timing from here — no component
 * invents its own duration or easing curve. This is what makes the motion
 * read as one consistent language instead of a pile of unrelated effects.
 *
 * Feel: Apple / Linear / Stripe / Framer / Vercel — premium, fast, never
 * bouncy or "gamey". Reference: the MX mark's own entrance (M and X glide
 * in and lock together, the wrench turns once and settles, pixels arrive
 * in a quick stagger) is the source these tokens were tuned to match —
 * every other animation in the app should feel like a smaller echo of
 * that same motion, not a different design language.
 */

// Premium "ease-out-expo"-family curve — fast start, long elegant settle.
// Used for nearly everything; this one curve is most of what makes the
// motion feel unified.
export const easePremium: Transition["ease"] = [0.16, 1, 0.3, 1];
export const easeInPremium: Transition["ease"] = [0.7, 0, 0.84, 0];

export const durations = {
  instant: 0.15,
  fast: 0.25,
  base: 0.4,
  slow: 0.6,
  logo: 0.9, // the MX entrance sequence's total budget — see opening-sequence.tsx
} as const;

export const springs = {
  /** Snappy, controlled — buttons, small UI lifts. Never floaty/bouncy. */
  crisp: { type: "spring", stiffness: 420, damping: 32, mass: 0.6 } as const,
  /** Slightly softer — logo lock-together, card hover. */
  soft: { type: "spring", stiffness: 260, damping: 26, mass: 0.7 } as const,
  /** For the wrench's 360° turn — one settle, no overshoot wobble. */
  wrench: { type: "spring", stiffness: 120, damping: 18, mass: 1 } as const,
};

// ---------------------------------------------------------------------------
// Shared variants — every entrance/hover animation in the app reuses one of
// these rather than defining its own initial/animate/whileHover object.
// ---------------------------------------------------------------------------

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: durations.slow, ease: easePremium } },
};

export const fadeLeft: Variants = {
  hidden: { opacity: 0, x: -24 },
  show: { opacity: 1, x: 0, transition: { duration: durations.slow, ease: easePremium } },
};

export const fadeRight: Variants = {
  hidden: { opacity: 0, x: 24 },
  show: { opacity: 1, x: 0, transition: { duration: durations.slow, ease: easePremium } },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.94 },
  show: { opacity: 1, scale: 1, transition: { duration: durations.base, ease: easePremium } },
};

/** The "premium reveal" — logo lock-together, hero elements, anything that
 * should feel like it's arriving with weight and settling precisely. */
export const premiumReveal: Variants = {
  hidden: { opacity: 0, y: 10, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { ...springs.soft } },
};

/** Stagger container — pixel blocks, feature grids, dashboard widgets,
 * category chips. Children should use `fadeUp` or `scaleIn`. */
export function staggerContainer(staggerDelay = 0.06, initialDelay = 0): Variants {
  return {
    hidden: {},
    show: {
      transition: { staggerChildren: staggerDelay, delayChildren: initialDelay },
    },
  };
}

/** Button hover/tap — soft lift, no scale-jump. Pair with a glow via CSS
 * (box-shadow transition), not a motion value — glow doesn't need JS. */
export const buttonMotion = {
  whileHover: { y: -1 },
  whileTap: { y: 0, scale: 0.98 },
  transition: springs.crisp,
};

/** Card hover — lift only; border-glow/background-shift are handled in CSS
 * (see globals.css `.card-hover`) since they're paint-only and shouldn't
 * touch JS on every pointer move. */
export const cardMotion = {
  whileHover: { y: -3 },
  transition: springs.soft,
};

/** Tiny shake for inline error states (form validation, failed action). */
export const errorShake: Variants = {
  shake: {
    x: [0, -6, 6, -4, 4, 0],
    transition: { duration: 0.4, ease: "easeInOut" },
  },
};

/** Success pulse — used for the "pixel burst" moment (e.g. after a
 * successful save/checkout), kept subtle per the brief: luxury, not confetti. */
export const successPulse: Variants = {
  hidden: { opacity: 0, scale: 0.8 },
  show: { opacity: 1, scale: 1, transition: springs.crisp },
};

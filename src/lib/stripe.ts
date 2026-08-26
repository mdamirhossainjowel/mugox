import Stripe from "stripe";
import { env } from "@/config/env";

/**
 * Premium Layer — Stripe client
 * Only instantiated when STRIPE_SECRET_KEY is configured. Every call site
 * checks `stripe` for null first, so the app runs fully without billing
 * configured (per the brief: infrastructure now, no live billing required).
 */
export const stripe = env.STRIPE_SECRET_KEY
  ? new Stripe(env.STRIPE_SECRET_KEY, { apiVersion: "2026-07-29.dahlia" })
  : null;

export const PLAN_PRICE_IDS: Record<"pro" | "team", string | undefined> = {
  pro: env.STRIPE_PRICE_PRO,
  team: env.STRIPE_PRICE_TEAM,
};

/**
 * Premium Layer — plan shape only. No billing logic in Milestone 1; this
 * exists so UI (badges, locked states, pricing page) has a stable contract
 * to render against before Stripe is wired up.
 */

export const PLANS = ["free", "pro", "team", "enterprise"] as const;
export type Plan = (typeof PLANS)[number];

export interface Subscription {
  plan: Plan;
  status: "active" | "trialing" | "past_due" | "canceled";
  currentPeriodEnd: string | null;
}

export const freeSubscription: Subscription = {
  plan: "free",
  status: "active",
  currentPeriodEnd: null,
};

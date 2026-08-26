import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/db/prisma";
import { env } from "@/config/env";
import { logger } from "@/lib/logger";

const PRICE_TO_PLAN: Record<string, "pro" | "team"> = {
  ...(env.STRIPE_PRICE_PRO ? { [env.STRIPE_PRICE_PRO]: "pro" as const } : {}),
  ...(env.STRIPE_PRICE_TEAM ? { [env.STRIPE_PRICE_TEAM]: "team" as const } : {}),
};

/**
 * Premium Layer — webhook
 * Keeps the local Subscription row in sync with Stripe. Verifies the
 * signature before touching the DB; returns 501 if billing isn't
 * configured so Stripe's retry logic doesn't hammer a dead endpoint.
 */
export async function POST(request: Request) {
  if (!stripe || !env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Billing isn't configured." }, { status: 501 });
  }

  const signature = request.headers.get("stripe-signature");
  const payload = await request.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature ?? "", env.STRIPE_WEBHOOK_SECRET);
  } catch (error) {
    logger.warn("Stripe webhook signature verification failed", { error });
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const checkoutSession = event.data.object as Stripe.Checkout.Session;
        const userId = checkoutSession.client_reference_id;
        const customerId = checkoutSession.customer as string | null;
        if (userId && customerId) {
          await prisma.subscription.update({
            where: { userId },
            data: { stripeCustomerId: customerId, status: "active" },
          });
        }
        break;
      }
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const stripeSub = event.data.object as Stripe.Subscription;
        const priceId = stripeSub.items.data[0]?.price.id;
        const plan = priceId ? PRICE_TO_PLAN[priceId] : undefined;

        await prisma.subscription.updateMany({
          where: { stripeCustomerId: stripeSub.customer as string },
          data: {
            stripeSubscriptionId: stripeSub.id,
            status: event.type === "customer.subscription.deleted" ? "canceled" : "active",
            plan: event.type === "customer.subscription.deleted" ? "free" : (plan ?? "free"),
            currentPeriodEnd: new Date(stripeSub.items.data[0]?.current_period_end * 1000),
          },
        });
        break;
      }
      default:
        break;
    }
  } catch (error) {
    logger.error("Stripe webhook handling failed", { error, eventType: event.type });
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}

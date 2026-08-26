import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/db/prisma";
import { stripe, PLAN_PRICE_IDS } from "@/lib/stripe";
import { siteConfig } from "@/config/site.config";
import { logger } from "@/lib/logger";
import { verifySameOrigin } from "@/lib/security/origin";
import { rateLimit, rateLimitPresets } from "@/lib/security/rate-limit";

const bodySchema = z.object({ plan: z.enum(["pro", "team"]) });

/**
 * Premium Layer — checkout
 * Creates a Stripe Checkout session for the requested plan. Returns 501
 * until STRIPE_SECRET_KEY and the plan's price ID are configured — the
 * route exists and is wired correctly now; it just has nothing to charge
 * against yet, per the brief's "infrastructure, not live billing" scope.
 */
export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { success } = rateLimit(
    `checkout:${session.user.id}`,
    rateLimitPresets.checkout.limit,
    rateLimitPresets.checkout.windowMs,
  );
  if (!success) return NextResponse.json({ error: "Too many attempts. Try again shortly." }, { status: 429 });

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid plan" }, { status: 422 });

  const priceId = PLAN_PRICE_IDS[parsed.data.plan];
  if (!stripe || !priceId) {
    return NextResponse.json(
      { error: "Billing isn't configured yet. Set STRIPE_SECRET_KEY and the plan price ID to enable checkout." },
      { status: 501 },
    );
  }

  const subscription = await prisma.subscription.findUnique({ where: { userId: session.user.id } });

  try {
    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: subscription?.stripeCustomerId ?? undefined,
      customer_email: subscription?.stripeCustomerId ? undefined : (session.user.email ?? undefined),
      client_reference_id: session.user.id,
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${siteConfig.url}/dashboard?checkout=success`,
      cancel_url: `${siteConfig.url}/pricing?checkout=canceled`,
    });

    return NextResponse.json({ url: checkoutSession.url });
  } catch (error) {
    logger.error("Stripe checkout session creation failed", { error });
    return NextResponse.json({ error: "Could not start checkout." }, { status: 500 });
  }
}

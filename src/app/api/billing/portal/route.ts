import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db/prisma";
import { stripe } from "@/lib/stripe";
import { siteConfig } from "@/config/site.config";
import { verifySameOrigin } from "@/lib/security/origin";

/** Premium Layer — Stripe customer portal (manage/cancel subscription). */
export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const subscription = await prisma.subscription.findUnique({ where: { userId: session.user.id } });
  if (!stripe || !subscription?.stripeCustomerId) {
    return NextResponse.json({ error: "No active billing account." }, { status: 400 });
  }

  const portalSession = await stripe.billingPortal.sessions.create({
    customer: subscription.stripeCustomerId,
    return_url: `${siteConfig.url}/settings`,
  });

  return NextResponse.json({ url: portalSession.url });
}

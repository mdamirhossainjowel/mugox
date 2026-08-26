"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useSession, signIn } from "next-auth/react";
import { Check, Loader2 } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const plans = [
  {
    id: "free" as const,
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Everything you need to try MugoX.",
    features: ["Core platform access", "Community support", "Standard themes"],
  },
  {
    id: "pro" as const,
    name: "Pro",
    price: "$12",
    period: "/month",
    description: "For individuals who want the full toolkit.",
    features: ["Everything in Free", "Premium themes", "Priority support", "Early access to new tools"],
    highlighted: true,
  },
  {
    id: "team" as const,
    name: "Team",
    price: "$29",
    period: "/month",
    description: "Shared workspaces for small teams.",
    features: ["Everything in Pro", "Team seats", "Shared settings & billing", "Admin controls"],
  },
];

/** Premium Layer — pricing UI, wired to /api/billing/checkout (Stripe-ready, not yet live). */
export function PricingPlans() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loadingPlan, setLoadingPlan] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);

  async function handleSelect(planId: "free" | "pro" | "team") {
    if (status !== "authenticated") {
      signIn(undefined, { callbackUrl: "/pricing" });
      return;
    }
    if (planId === "free") {
      router.push("/dashboard");
      return;
    }

    setLoadingPlan(planId);
    setNotice(null);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: planId }),
      });
      const data = await res.json();
      if (res.ok && data.url) {
        window.location.href = data.url;
        return;
      }
      setNotice(data.error ?? "Checkout isn't available yet.");
    } catch {
      setNotice("Checkout isn't available yet.");
    } finally {
      setLoadingPlan(null);
    }
  }

  return (
    <div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {plans.map((plan) => (
          <Card
            key={plan.id}
            className={cn("flex flex-col", plan.highlighted && "border-accent shadow-ambient")}
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{plan.name}</CardTitle>
                {plan.highlighted && <Badge variant="premium">Popular</Badge>}
              </div>
              <CardDescription>{plan.description}</CardDescription>
              <p className="pt-2">
                <span className="font-display text-3xl font-semibold text-ink">{plan.price}</span>
                <span className="text-sm text-ink-muted"> {plan.period}</span>
              </p>
            </CardHeader>
            <CardContent className="flex-1">
              <ul className="space-y-2.5">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm text-ink-muted">
                    <Check className="mt-0.5 size-4 shrink-0 text-accent" />
                    {feature}
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Button
                className="w-full"
                variant={plan.highlighted ? "default" : "outline"}
                disabled={loadingPlan !== null}
                onClick={() => handleSelect(plan.id)}
              >
                {loadingPlan === plan.id && <Loader2 className="size-4 animate-spin" />}
                {plan.id === "free" ? "Get started" : `Choose ${plan.name}`}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
      {notice && <p className="mt-6 text-center text-sm text-ink-muted">{notice}</p>}
      {session?.user && (
        <p className="mt-2 text-center text-xs text-ink-faint">
          Signed in as {session.user.email} — enterprise plans: {" "}
          <Link href="/contact" className="text-accent hover:underline">
            contact us
          </Link>
          .
        </p>
      )}
    </div>
  );
}

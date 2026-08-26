import { useTranslations } from "next-intl";
import { Layers, Zap, ShieldCheck, Globe2, Palette, LineChart } from "lucide-react";
import { Reveal } from "./reveal";

const featureIcons = [Layers, Zap, ShieldCheck, Globe2, Palette, LineChart] as const;
const featureKeys = [
  ["Feature-driven architecture", "Every tool ships as an isolated module — nothing new ever touches the platform shell."],
  ["Runs in the browser", "No round-trip to a server for the tools themselves — instant, private, and fast."],
  ["Role-based from day one", "Guest, User, Premium, Admin, Super Admin — the permission model scales before the users do."],
  ["Global by default", "Locale-aware routing across five languages, RTL-ready, built into the URL structure."],
  ["Seven themes, one token set", "Dark, light, premium, glass, ocean, cyber — every surface reads from the same variables."],
  ["Analytics-ready", "GA, GTM, Clarity, and custom event tracking wired in and dormant until you flip them on."],
] as const;

export function Features() {
  const t = useTranslations("home");

  return (
    <section id="features" className="mx-auto max-w-5xl px-4 py-28">
      <Reveal className="mx-auto max-w-xl text-center">
        <p className="text-sm font-medium text-accent">{t("featuresEyebrow")}</p>
        <h2 className="mt-3 text-balance font-display text-3xl font-semibold tracking-tight text-ink md:text-4xl">
          {t("featuresTitle")}
        </h2>
      </Reveal>

      <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {featureKeys.map(([title, body], i) => {
          const Icon = featureIcons[i];
          return (
            <Reveal key={title} delay={(i % 3) * 0.08}>
              <div className="h-full rounded-xl border border-border bg-surface p-6 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-accent/30 hover:shadow-[0_0_0_1px_color-mix(in_oklab,var(--color-accent)_25%,transparent),0_16px_32px_-12px_hsl(var(--shadow-color)/0.6)]">
                <div className="flex size-10 items-center justify-center rounded-lg bg-surface-raised">
                  <Icon className="size-5 text-accent" />
                </div>
                <h3 className="mt-4 font-display text-base font-semibold text-ink">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{body}</p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

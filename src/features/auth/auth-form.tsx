"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslations } from "next-intl";
import { Mail, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { registerUser } from "./actions";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

type FormValues = z.infer<typeof schema>;

/**
 * Shared credentials form for Login/Register, wired to the real Auth
 * Layer: the Google button calls next-auth/react's signIn directly, and
 * credentials submit through Auth.js sign-in (login) or the registerUser
 * server action (register, which creates the account then signs in).
 *
 * `googleEnabled` is passed from the server (login/register page.tsx,
 * which can read the non-public AUTH_GOOGLE_ID env var) — the button only
 * renders when Google OAuth is actually configured, rather than showing a
 * button that would fail with a confusing error if clicked.
 */
export function AuthForm({ mode, googleEnabled }: { mode: "login" | "register"; googleEnabled: boolean }) {
  const t = useTranslations("auth");
  const router = useRouter();
  const [formError, setFormError] = React.useState<string | null>(null);
  const [oauthLoading, setOauthLoading] = React.useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function onSubmit(values: FormValues) {
    setFormError(null);
    try {
      if (mode === "register") {
        await registerUser(values);
      } else {
        const result = await signIn("credentials", { ...values, redirect: false });
        if (result?.error) {
          setFormError("Invalid email or password.");
          return;
        }
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setFormError(mode === "register" ? "Could not create your account." : "Something went wrong.");
    }
  }

  async function handleGoogle() {
    setOauthLoading(true);
    await signIn("google", { callbackUrl: "/dashboard" });
  }

  return (
    <div className="space-y-6">
      {googleEnabled && (
        <>
          <div className="space-y-2">
            <Button variant="outline" className="w-full" onClick={handleGoogle} disabled={oauthLoading}>
              {oauthLoading ? <Loader2 className="size-4 animate-spin" /> : <Mail className="size-4" />}
              {t("continueWithGoogle")}
            </Button>
          </div>

          <div className="flex items-center gap-3">
            <Separator className="flex-1" />
            <span className="text-xs text-ink-faint">{t("orDivider")}</span>
            <Separator className="flex-1" />
          </div>
        </>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">{t("emailLabel")}</Label>
          <Input id="email" type="email" autoComplete="email" {...register("email")} />
          {errors.email && <p className="text-xs text-danger">{errors.email.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">{t("passwordLabel")}</Label>
          <Input
            id="password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            {...register("password")}
          />
          {errors.password && <p className="text-xs text-danger">{errors.password.message}</p>}
        </div>

        {mode === "login" && (
          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-ink-muted">
              <input type="checkbox" className="size-3.5 rounded border-border-strong accent-[var(--color-accent)]" />
              {t("rememberMe")}
            </label>
            <a href="#" className="text-accent hover:underline">
              {t("forgotPassword")}
            </a>
          </div>
        )}

        {formError && <p className="text-sm text-danger">{formError}</p>}

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="size-4 animate-spin" />}
          {mode === "login" ? t("loginTitle") : t("registerTitle")}
        </Button>
      </form>
    </div>
  );
}

"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslations } from "next-intl";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/components/analytics/analytics";
import { submitContactMessage } from "./actions";

const schema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  subject: z.string().min(1).max(150),
  message: z.string().min(10).max(4000),
});

type FormValues = z.infer<typeof schema>;

export function ContactForm() {
  const t = useTranslations("contact.form");
  const [submitted, setSubmitted] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function onSubmit(values: FormValues) {
    setServerError(null);
    try {
      await submitContactMessage(values);
      // No user-submitted content in the payload — subject/message could
      // contain personal information, and the event itself (a submission
      // happened) is all analytics needs.
      trackEvent("contact_form_submit");
      setSubmitted(true);
      reset();
    } catch {
      // Server actions serialize thrown errors into a generic Error on the
      // client — AppError's .code/.message don't survive the RSC boundary,
      // so this shows one honest, translated fallback rather than trying
      // to recover a specific error code that isn't actually there.
      setServerError(t("errorGeneric"));
    }
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-surface p-10 text-center">
        <CheckCircle2 className="size-8 text-success" />
        <p className="font-display text-lg font-semibold text-ink">{t("successTitle")}</p>
        <p className="text-sm text-ink-muted">{t("successBody")}</p>
        <Button variant="outline" size="sm" className="mt-2" onClick={() => setSubmitted(false)}>
          {t("sendAnother")}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="name">{t("nameLabel")}</Label>
          <Input id="name" autoComplete="name" aria-invalid={!!errors.name} {...register("name")} />
          {errors.name && <p className="text-xs text-danger">{t("nameError")}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">{t("emailLabel")}</Label>
          <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register("email")} />
          {errors.email && <p className="text-xs text-danger">{t("emailError")}</p>}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="subject">{t("subjectLabel")}</Label>
        <Input id="subject" aria-invalid={!!errors.subject} {...register("subject")} />
        {errors.subject && <p className="text-xs text-danger">{t("subjectError")}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="message">{t("messageLabel")}</Label>
        <Textarea id="message" rows={6} aria-invalid={!!errors.message} {...register("message")} />
        {errors.message && <p className="text-xs text-danger">{t("messageError")}</p>}
      </div>

      {serverError && (
        <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-sm text-danger">
          {serverError}
        </p>
      )}

      <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
        {isSubmitting && <Loader2 className="size-4 animate-spin" />}
        {t("submitButton")}
      </Button>
    </form>
  );
}

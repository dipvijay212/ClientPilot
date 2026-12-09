"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, MailCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Alert } from "@/components/ui/alert";
import { Button, buttonStyles } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { appConfig } from "@/config";
import { authService } from "../services/auth.service";
import { forgotPasswordSchema, type ForgotPasswordFormValues } from "../schemas/auth.schema";

const backLink = (
  <Link href="/login" className={buttonStyles({ variant: "ghost", size: "sm", className: "-ml-3" })}>
    <ArrowLeft className="size-4" aria-hidden="true" />
    Back to sign in
  </Link>
);

export function ForgotPasswordForm() {
  const [sent, setSent] = useState<{ email: string; demoResetUrl?: string } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = handleSubmit(async ({ email }) => {
    setFormError(null);
    const result = await authService.requestPasswordReset({ email });
    if (!result.ok) {
      setFormError(result.error.message);
      return;
    }
    setSent({ email, demoResetUrl: result.data.demoResetUrl });
  });

  if (sent) {
    return (
      <div>
        {backLink}
        <span className="mt-6 inline-flex size-12 items-center justify-center rounded-xl bg-success/10 text-success">
          <MailCheck className="size-6" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">Check your email</h1>
        <p className="mt-1.5 text-sm text-muted-foreground" role="status">
          If an account exists for <span className="font-medium text-foreground">{sent.email}</span>, you&apos;ll receive a
          link to reset your password shortly.
        </p>
        {appConfig.api.useMock && (
          <Alert tone="info" title="Demo mode — no email is sent" className="mt-6">
            {sent.demoResetUrl ? (
              <>
                <p>Use this link to continue as if you had opened the email:</p>
                <Link href={sent.demoResetUrl} className="mt-2 inline-block font-medium text-primary hover:underline">
                  Open demo reset link
                </Link>
              </>
            ) : (
              <p>Reset links are only generated for the demo account ({appConfig.auth.demoCredentials.email}).</p>
            )}
          </Alert>
        )}
      </div>
    );
  }

  return (
    <div>
      {backLink}
      <h1 className="mt-6 text-2xl font-semibold tracking-tight">Forgot your password?</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">Enter your email and we&apos;ll send you a link to reset it.</p>

      <form onSubmit={onSubmit} noValidate className="mt-6 flex flex-col gap-4">
        {formError && <Alert tone="danger">{formError}</Alert>}
        <FormField id="email" label="Email address" error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-description" : undefined}
            {...register("email")}
          />
        </FormField>
        <Button type="submit" size="lg" loading={isSubmitting} className="w-full">
          {isSubmitting ? "Sending link…" : "Send reset link"}
        </Button>
      </form>
    </div>
  );
}

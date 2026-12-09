"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Check, CircleCheck, Circle, LinkIcon } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Alert } from "@/components/ui/alert";
import { Button, buttonStyles } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { PasswordInput } from "@/components/ui/password-input";
import { appConfig } from "@/config";
import { cn } from "@/lib/utils";
import { authService } from "../services/auth.service";
import { PASSWORD_RULES, resetPasswordSchema, type ResetPasswordFormValues } from "../schemas/auth.schema";

export function ResetPasswordForm() {
  const token = useSearchParams().get("token");
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });
  const password = useWatch({ control, name: "password" });

  if (!token) {
    return (
      <div>
        <span className="inline-flex size-12 items-center justify-center rounded-xl bg-danger/10 text-danger">
          <LinkIcon className="size-6" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">Invalid reset link</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">This link is missing its reset token. Request a new link to continue.</p>
        <Link href="/forgot-password" className={buttonStyles({ size: "lg", className: "mt-6 w-full" })}>
          Request a new link
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div>
        <span className="inline-flex size-12 items-center justify-center rounded-xl bg-success/10 text-success">
          <CircleCheck className="size-6" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">Password updated</h1>
        <p className="mt-1.5 text-sm text-muted-foreground" role="status">
          You can now sign in with your new password.
        </p>
        {appConfig.api.useMock && (
          <Alert tone="info" title="Demo mode" className="mt-6">
            The new password was validated but not saved. Keep using the demo credentials to sign in.
          </Alert>
        )}
        <Link href="/login" className={buttonStyles({ size: "lg", className: "mt-6 w-full" })}>
          Go to sign in
        </Link>
      </div>
    );
  }

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const result = await authService.resetPassword({ token, password: values.password });
    if (!result.ok) {
      setFormError(result.error.message);
      return;
    }
    setDone(true);
  });

  return (
    <div>
      <Link href="/login" className={buttonStyles({ variant: "ghost", size: "sm", className: "-ml-3" })}>
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to sign in
      </Link>
      <h1 className="mt-6 text-2xl font-semibold tracking-tight">Set a new password</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">Choose a strong password you don&apos;t use anywhere else.</p>

      <form onSubmit={onSubmit} noValidate className="mt-6 flex flex-col gap-4">
        {formError && (
          <Alert
            tone="danger"
            action={
              <Link href="/forgot-password" className="text-sm font-medium text-primary hover:underline">
                Request a new link
              </Link>
            }
          >
            {formError}
          </Alert>
        )}

        <FormField id="password" label="New password" error={errors.password?.message}>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            invalid={Boolean(errors.password)}
            aria-describedby={["password-rules", errors.password ? "password-description" : null].filter(Boolean).join(" ")}
            {...register("password")}
          />
        </FormField>

        <ul id="password-rules" aria-label="Password requirements" className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
          {PASSWORD_RULES.map((rule) => {
            const met = rule.test(password);
            return (
              <li key={rule.id} className={cn("flex items-center gap-1.5", met ? "text-success" : "text-muted-foreground")}>
                {met ? <Check className="size-3.5" aria-hidden="true" /> : <Circle className="size-3" aria-hidden="true" />}
                {rule.label}
                <span className="sr-only">{met ? "(met)" : "(not met)"}</span>
              </li>
            );
          })}
        </ul>

        <FormField id="confirmPassword" label="Confirm new password" error={errors.confirmPassword?.message}>
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            invalid={Boolean(errors.confirmPassword)}
            aria-describedby={errors.confirmPassword ? "confirmPassword-description" : undefined}
            {...register("confirmPassword")}
          />
        </FormField>

        <Button type="submit" size="lg" loading={isSubmitting} className="mt-2 w-full">
          {isSubmitting ? "Updating…" : "Update password"}
        </Button>
      </form>
    </div>
  );
}

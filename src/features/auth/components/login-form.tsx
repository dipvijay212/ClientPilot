"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { appConfig } from "@/config";
import { useAuthStore } from "@/store/auth.store";
import type { SignOutReason } from "@/types";
import { loginSchema, type LoginFormValues } from "../schemas/auth.schema";
import { DemoModeNotice } from "./demo-mode-notice";

const REASON_MESSAGES: Record<SignOutReason, { tone: "success" | "warning" | "info"; text: string }> = {
  "signed-out": { tone: "success", text: "You've been signed out." },
  expired: { tone: "warning", text: "Your session expired. Please sign in again." },
  unauthorized: { tone: "info", text: "Please sign in to continue." },
};

function isReason(value: string | null): value is SignOutReason {
  return value !== null && value in REASON_MESSAGES;
}

export function LoginForm() {
  const searchParams = useSearchParams();
  const reason = searchParams.get("reason");
  const login = useAuthStore((state) => state.login);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", remember: false },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const result = await login(values);
    if (!result.ok) {
      setFormError(result.error.message);
      setValue("password", "");
      setFocus("password");
      return;
    }
    toast.success(`Welcome back, ${result.data.user.name.split(" ")[0]}!`);
    // GuestGuard redirects to ?next or the dashboard.
  });

  const fillDemo = () => {
    const { email, password } = appConfig.auth.demoCredentials;
    setValue("email", email, { shouldValidate: true });
    setValue("password", password, { shouldValidate: true });
    setFocus("password");
  };

  const notice = isReason(reason) ? REASON_MESSAGES[reason] : null;

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Sign in to your workspace</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">Single-admin access. Public registration is disabled.</p>

      <div className="mt-6 flex flex-col gap-3">
        {notice && <Alert tone={notice.tone}>{notice.text}</Alert>}
        <DemoModeNotice onUseCredentials={fillDemo} />
      </div>

      <form onSubmit={onSubmit} noValidate className="mt-6 flex flex-col gap-4" aria-describedby={formError ? "login-error" : undefined}>
        {formError && (
          <div id="login-error">
            <Alert tone="danger">{formError}</Alert>
          </div>
        )}

        <FormField id="email" label="Email address" error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            autoComplete="username"
            inputMode="email"
            placeholder="you@example.com"
            invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-description" : undefined}
            {...register("email")}
          />
        </FormField>

        <FormField id="password" label="Password" error={errors.password?.message}>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            placeholder="••••••••"
            invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "password-description" : undefined}
            {...register("password")}
          />
        </FormField>

        <div className="flex items-center justify-between gap-3">
          <Checkbox label="Remember me" {...register("remember")} />
          <Link
            href="/forgot-password"
            className="rounded text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Forgot password?
          </Link>
        </div>

        <Button type="submit" size="lg" loading={isSubmitting} className="mt-2 w-full">
          {isSubmitting ? "Signing in…" : "Sign in"}
        </Button>
      </form>
    </div>
  );
}

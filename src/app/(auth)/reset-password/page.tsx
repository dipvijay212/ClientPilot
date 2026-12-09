import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthFormSkeleton, ResetPasswordForm } from "@/features/auth";

export const metadata: Metadata = {
  title: "Reset password",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<AuthFormSkeleton />}>
      <ResetPasswordForm />
    </Suspense>
  );
}

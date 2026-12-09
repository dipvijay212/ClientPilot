import { z } from "zod";

const email = z.string().trim().min(1, "Enter your email address").pipe(z.email("Enter a valid email address"));

export const loginSchema = z.object({
  email,
  // Only presence is checked at login; strength rules apply when setting a password.
  password: z.string().min(1, "Enter your password"),
  remember: z.boolean(),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({ email });

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const PASSWORD_RULES = [
  { id: "length", label: "At least 8 characters", test: (value: string) => value.length >= 8 },
  { id: "upper", label: "One uppercase letter", test: (value: string) => /[A-Z]/.test(value) },
  { id: "lower", label: "One lowercase letter", test: (value: string) => /[a-z]/.test(value) },
  { id: "number", label: "One number", test: (value: string) => /\d/.test(value) },
] as const;

export const newPasswordSchema = z
  .string()
  .max(128, "Use at most 128 characters")
  .superRefine((value, context) => {
    const failed = PASSWORD_RULES.find((rule) => !rule.test(value));
    if (failed) context.addIssue({ code: "custom", message: `Password needs: ${failed.label.toLowerCase()}` });
  });

export const resetPasswordSchema = z
  .object({
    password: newPasswordSchema,
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

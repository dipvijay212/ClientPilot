import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface FormFieldProps {
  /** Must match the id of the control rendered as children. */
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * Label + control + hint/error wrapper. Give the child control
 * aria-describedby={`${id}-description`} so the message is announced.
 */
export function FormField({ id, label, error, hint, required, className, children }: FormFieldProps) {
  const message = error ?? hint;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
        {required && (
          <span className="ml-0.5 text-danger" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {message && (
        <p
          id={`${id}-description`}
          role={error ? "alert" : undefined}
          className={cn("text-xs", error ? "text-danger" : "text-muted-foreground")}
        >
          {message}
        </p>
      )}
    </div>
  );
}

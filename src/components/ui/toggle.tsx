"use client";

import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface ToggleProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: ReactNode;
  description?: ReactNode;
  /** Visually hide the label (it stays available to screen readers). */
  hideLabel?: boolean;
  disabled?: boolean;
  size?: "sm" | "md";
  id?: string;
  className?: string;
}

/** On/off switch (role="switch"). Use Checkbox for form-style yes/no answers. */
export function Toggle({
  checked,
  onCheckedChange,
  label,
  description,
  hideLabel,
  disabled,
  size = "md",
  id,
  className,
}: ToggleProps) {
  const generatedId = useId();
  const switchId = id ?? generatedId;
  const labelId = `${switchId}-label`;
  const descriptionId = description ? `${switchId}-description` : undefined;

  return (
    <div className={cn("flex items-start justify-between gap-4", className)}>
      <div className={cn("grid gap-0.5", hideLabel && "sr-only")}>
        <span id={labelId} className="text-sm font-medium text-foreground">
          {label}
        </span>
        {description && (
          <span id={descriptionId} className="text-xs text-muted-foreground">
            {description}
          </span>
        )}
      </div>
      <button
        id={switchId}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        aria-describedby={descriptionId}
        disabled={disabled}
        onClick={() => onCheckedChange(!checked)}
        className={cn(
          "relative inline-flex shrink-0 cursor-pointer items-center rounded-full transition-colors",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
          "disabled:cursor-not-allowed disabled:opacity-50",
          checked ? "bg-primary" : "bg-input",
          size === "sm" ? "h-5 w-9" : "h-6 w-11",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "inline-block rounded-full bg-white shadow-sm transition-transform",
            size === "sm" ? "size-4" : "size-5",
            checked ? (size === "sm" ? "translate-x-4.5" : "translate-x-5.5") : "translate-x-0.5",
          )}
        />
      </button>
    </div>
  );
}

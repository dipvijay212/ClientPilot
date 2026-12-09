import type { InputHTMLAttributes, Ref } from "react";
import { cn } from "@/lib/utils";
import { fieldBase, fieldInvalid } from "./styles";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
  ref?: Ref<HTMLInputElement>;
}

/** React 19: `ref` is a regular prop, so this works with react-hook-form's register(). */
export function Input({ className, invalid, type = "text", ...props }: InputProps) {
  return (
    <input
      type={type}
      aria-invalid={invalid || undefined}
      className={cn(fieldBase, "h-10 px-3", invalid && fieldInvalid, className)}
      {...props}
    />
  );
}

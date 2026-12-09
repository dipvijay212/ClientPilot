import { ChevronDown } from "lucide-react";
import type { Ref, SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { fieldBase, fieldInvalid } from "./styles";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "children"> {
  options: readonly SelectOption[];
  /** Rendered as an empty first option. */
  placeholder?: string;
  invalid?: boolean;
  /** Wrapper class (width, margins). `className` targets the <select>. */
  containerClassName?: string;
  ref?: Ref<HTMLSelectElement>;
}

/** Native <select> for full keyboard, screen reader and mobile support. */
export function Select({ options, placeholder, invalid, className, containerClassName, ...props }: SelectProps) {
  return (
    <div className={cn("relative", containerClassName)}>
      <select
        aria-invalid={invalid || undefined}
        className={cn(fieldBase, "h-10 cursor-pointer appearance-none pr-9 pl-3", invalid && fieldInvalid, className)}
        {...props}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
    </div>
  );
}

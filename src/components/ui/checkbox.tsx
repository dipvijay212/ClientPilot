import { Check, Minus } from "lucide-react";
import { useId, type InputHTMLAttributes, type ReactNode, type Ref } from "react";
import { cn } from "@/lib/utils";

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: ReactNode;
  description?: ReactNode;
  /** Visual "some selected" state (e.g. select-all in a table). */
  indeterminate?: boolean;
  ref?: Ref<HTMLInputElement>;
}

export function Checkbox({ label, description, indeterminate, className, id, ref, ...props }: CheckboxProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionId = description ? `${inputId}-description` : undefined;

  const setRef = (node: HTMLInputElement | null) => {
    if (node) node.indeterminate = Boolean(indeterminate);
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };

  const box = (
    <span className="relative inline-flex size-4 shrink-0">
      <input
        ref={setRef}
        id={inputId}
        type="checkbox"
        aria-describedby={descriptionId}
        className={cn(
          "peer size-4 shrink-0 cursor-pointer appearance-none rounded border border-input bg-card shadow-xs transition-colors",
          "checked:border-primary checked:bg-primary",
          indeterminate && "border-primary bg-primary",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
          "disabled:cursor-not-allowed disabled:opacity-50",
        )}
        {...props}
      />
      {indeterminate ? (
        <Minus className="pointer-events-none absolute inset-0 m-auto size-3 text-primary-foreground" strokeWidth={3} aria-hidden="true" />
      ) : (
        <Check className="pointer-events-none absolute inset-0 m-auto size-3 text-primary-foreground opacity-0 peer-checked:opacity-100" strokeWidth={3} aria-hidden="true" />
      )}
    </span>
  );

  if (!label) return <span className={className}>{box}</span>;

  return (
    <div className={cn("flex items-start gap-2.5", className)}>
      <span className="mt-0.5 inline-flex">{box}</span>
      <div className="grid gap-0.5">
        <label htmlFor={inputId} className="cursor-pointer text-sm font-medium leading-snug text-foreground">
          {label}
        </label>
        {description && (
          <p id={descriptionId} className="text-xs text-muted-foreground">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

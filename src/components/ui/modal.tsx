"use client";

import { X } from "lucide-react";
import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { useNativeDialog } from "./use-native-dialog";

const sizes = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
} as const;

export interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /** Action buttons, right-aligned. */
  footer?: ReactNode;
  size?: keyof typeof sizes;
  /** Keep the title for screen readers but don't show the header (custom layouts). */
  hideHeader?: boolean;
  className?: string;
  bodyClassName?: string;
}

/** Centered dialog. Mark the element that should receive focus with `data-autofocus`. */
export function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  size = "md",
  hideHeader,
  className,
  bodyClassName,
}: ModalProps) {
  const dialog = useNativeDialog(open, onOpenChange);
  const titleId = useId();
  const descriptionId = useId();

  return (
    <dialog
      {...dialog}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      className={cn(
        "m-auto w-[calc(100%-2rem)] overflow-visible rounded-2xl border border-border bg-card p-0 text-card-foreground shadow-modal outline-none",
        "open:animate-scale-in",
        sizes[size],
        className,
      )}
    >
      <div className="flex max-h-[85dvh] flex-col">
        {hideHeader ? (
          <h2 id={titleId} className="sr-only">
            {title}
          </h2>
        ) : (
          <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-3">
            <div className="min-w-0">
              <h2 id={titleId} className="text-lg font-semibold tracking-tight">
                {title}
              </h2>
              {description && (
                <p id={descriptionId} className="mt-1 text-sm text-muted-foreground">
                  {description}
                </p>
              )}
            </div>
            <Button variant="ghost" size="icon-sm" aria-label="Close dialog" onClick={() => onOpenChange(false)} className="-mt-1 -mr-1">
              <X className="size-4" aria-hidden="true" />
            </Button>
          </div>
        )}
        {children !== undefined && (
          <div className={cn("min-h-0 flex-1 overflow-y-auto px-5 pb-5", hideHeader && "p-0", bodyClassName)}>{children}</div>
        )}
        {footer && (
          <div className="flex flex-col-reverse gap-2 rounded-b-2xl border-t border-border bg-muted/40 px-5 py-3 sm:flex-row sm:justify-end">
            {footer}
          </div>
        )}
      </div>
    </dialog>
  );
}

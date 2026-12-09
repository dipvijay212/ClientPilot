"use client";

import { X } from "lucide-react";
import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { useNativeDialog } from "./use-native-dialog";

const widths = {
  sm: "w-72",
  md: "w-96",
  lg: "w-[32rem]",
} as const;

export interface DrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  side?: "left" | "right";
  size?: keyof typeof widths;
  children?: ReactNode;
  footer?: ReactNode;
  /** Keep the title for screen readers but render a custom header via children. */
  hideHeader?: boolean;
  className?: string;
  bodyClassName?: string;
}

/** Side panel on a native <dialog>. Mark the element to focus with `data-autofocus`. */
export function Drawer({
  open,
  onOpenChange,
  title,
  description,
  side = "right",
  size = "md",
  children,
  footer,
  hideHeader,
  className,
  bodyClassName,
}: DrawerProps) {
  const dialog = useNativeDialog(open, onOpenChange);
  const titleId = useId();
  const descriptionId = useId();

  return (
    <dialog
      {...dialog}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      className={cn(
        "fixed inset-y-0 m-0 h-dvh max-h-none max-w-[calc(100vw-3rem)] border-border bg-card p-0 text-card-foreground shadow-modal outline-none",
        side === "left" ? "right-auto left-0 border-r open:animate-slide-in-left" : "right-0 left-auto border-l open:animate-slide-in-right",
        widths[size],
        className,
      )}
    >
      <div className="flex h-full flex-col">
        {hideHeader ? (
          <h2 id={titleId} className="sr-only">
            {title}
          </h2>
        ) : (
          <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
            <div className="min-w-0">
              <h2 id={titleId} className="text-base font-semibold tracking-tight">
                {title}
              </h2>
              {description && (
                <p id={descriptionId} className="mt-1 text-sm text-muted-foreground">
                  {description}
                </p>
              )}
            </div>
            <Button variant="ghost" size="icon-sm" aria-label="Close panel" onClick={() => onOpenChange(false)} className="-mr-1">
              <X className="size-4" aria-hidden="true" />
            </Button>
          </div>
        )}
        <div className={cn("scrollbar-thin min-h-0 flex-1 overflow-y-auto", !hideHeader && "p-5", bodyClassName)}>{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-border px-5 py-3">{footer}</div>}
      </div>
    </dialog>
  );
}

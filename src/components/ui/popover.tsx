"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface PopoverRenderProps {
  close: () => void;
}

export interface PopoverProps {
  /** Trigger button content. */
  trigger: ReactNode;
  /** Accessible name for the trigger button. */
  triggerLabel: string;
  triggerClassName?: string;
  children: ReactNode | ((props: PopoverRenderProps) => ReactNode);
  align?: "start" | "end";
  panelClassName?: string;
  /** ARIA popup type announced by the trigger. */
  popupRole?: "menu" | "dialog";
  className?: string;
}

/**
 * Anchored panel opened by a button. Closes on outside click, Escape (focus
 * returns to the trigger) and when `close()` is called from the content.
 * Content is only mounted while open.
 */
export function Popover({
  trigger,
  triggerLabel,
  triggerClassName,
  children,
  align = "end",
  panelClassName,
  popupRole = "dialog",
  className,
}: PopoverProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const triggerId = useId();

  const close = useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) document.getElementById(triggerId)?.focus();
  }, [triggerId]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) close(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        close();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        id={triggerId}
        type="button"
        aria-label={triggerLabel}
        aria-haspopup={popupRole}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((value) => !value)}
        className={triggerClassName}
      >
        {trigger}
      </button>
      {open && (
        <div
          id={panelId}
          className={cn(
            "absolute top-full z-50 mt-2 max-w-[calc(100vw-1rem)] min-w-48 origin-top rounded-xl border border-border bg-popover text-foreground shadow-popover animate-scale-in",
            align === "end" ? "right-0" : "left-0",
            panelClassName,
          )}
          onKeyDown={(event) => {
            if (event.key === "Tab" && popupRole === "menu") close(false);
          }}
        >
          {typeof children === "function" ? children({ close: () => close() }) : children}
        </div>
      )}
    </div>
  );
}

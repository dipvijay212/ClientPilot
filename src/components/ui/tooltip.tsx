"use client";

import {
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

type Side = "top" | "right" | "bottom" | "left";

export interface TooltipProps {
  content: ReactNode;
  /** A single focusable element (button, link). */
  children: ReactElement<{ "aria-describedby"?: string }>;
  side?: Side;
  /** Skip showing (e.g. sidebar tooltips when the sidebar is expanded). */
  disabled?: boolean;
  /** Set when the content repeats the element's accessible name. */
  decorative?: boolean;
  delayMs?: number;
  className?: string;
}

const GAP = 8;

function positionFor(rect: DOMRect, side: Side): CSSProperties {
  switch (side) {
    case "right":
      return { top: rect.top + rect.height / 2, left: rect.right + GAP, transform: "translateY(-50%)" };
    case "left":
      return { top: rect.top + rect.height / 2, left: rect.left - GAP, transform: "translate(-100%, -50%)" };
    case "bottom":
      return { top: rect.bottom + GAP, left: rect.left + rect.width / 2, transform: "translateX(-50%)" };
    default:
      return { top: rect.top - GAP, left: rect.left + rect.width / 2, transform: "translate(-50%, -100%)" };
  }
}

/**
 * Hover/focus tooltip rendered in a portal with fixed positioning, so it is
 * never clipped by scrolling containers (e.g. the sidebar).
 */
export function Tooltip({ content, children, side = "top", disabled, decorative, delayMs = 150, className }: TooltipProps) {
  const id = useId();
  const anchorRef = useRef<HTMLSpanElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [style, setStyle] = useState<CSSProperties | null>(null);

  const hide = useCallback(() => {
    window.clearTimeout(timer.current);
    setStyle(null);
  }, []);

  const show = (immediate: boolean) => {
    if (disabled) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const rect = anchorRef.current?.firstElementChild?.getBoundingClientRect();
      if (rect) setStyle(positionFor(rect, side));
    }, immediate ? 0 : delayMs);
  };

  useEffect(() => {
    if (!style) return;
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && hide();
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", hide, true);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", hide, true);
    };
  }, [style, hide]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const visible = style !== null && !disabled;
  const child =
    !decorative && visible && isValidElement(children) ? cloneElement(children, { "aria-describedby": id }) : children;

  return (
    <span
      ref={anchorRef}
      className="contents"
      onPointerEnter={() => show(false)}
      onPointerLeave={hide}
      onFocus={() => show(true)}
      onBlur={hide}
    >
      {child}
      {visible &&
        createPortal(
          <span
            id={id}
            role="tooltip"
            style={style}
            className={cn(
              "pointer-events-none fixed z-[100] max-w-xs rounded-md bg-foreground px-2 py-1 text-xs font-medium text-background shadow-popover animate-fade-in",
              className,
            )}
          >
            {content}
          </span>,
          document.body,
        )}
    </span>
  );
}

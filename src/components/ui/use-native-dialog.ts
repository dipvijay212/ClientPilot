"use client";

import { useEffect, useRef, type MouseEvent, type PointerEvent } from "react";

/**
 * Drives a native <dialog> from React state. The browser provides the focus
 * trap, Escape handling, top-layer stacking and focus restoration.
 *
 * Initial focus goes to the first element marked `data-autofocus`, otherwise
 * to the dialog itself (React's autoFocus doesn't apply to pre-mounted dialogs).
 */
export function useNativeDialog(open: boolean, onOpenChange: (open: boolean) => void) {
  const ref = useRef<HTMLDialogElement>(null);
  const pointerDownOnBackdrop = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      const target = dialog.querySelector<HTMLElement>("[data-autofocus]");
      (target ?? dialog).focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return {
    ref,
    tabIndex: -1,
    onClose: () => {
      if (open) onOpenChange(false);
    },
    onPointerDown: (event: PointerEvent<HTMLDialogElement>) => {
      pointerDownOnBackdrop.current = event.target === event.currentTarget;
    },
    onClick: (event: MouseEvent<HTMLDialogElement>) => {
      if (pointerDownOnBackdrop.current && event.target === event.currentTarget) onOpenChange(false);
      pointerDownOnBackdrop.current = false;
    },
  };
}

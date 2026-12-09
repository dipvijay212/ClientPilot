"use client";

import { Check, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Popover } from "./popover";

export type DropdownEntry =
  | {
      type: "item";
      id: string;
      label: ReactNode;
      icon?: LucideIcon;
      onSelect?: () => void;
      href?: string;
      /** When defined, the item is a radio item (e.g. theme choice). */
      checked?: boolean;
      danger?: boolean;
      disabled?: boolean;
      shortcut?: string;
    }
  | { type: "separator"; id: string }
  | { type: "label"; id: string; label: ReactNode };

export interface DropdownProps {
  trigger: ReactNode;
  triggerLabel: string;
  triggerClassName?: string;
  items: readonly DropdownEntry[];
  /** Optional content above the items (e.g. signed-in user). */
  header?: ReactNode;
  align?: "start" | "end";
  className?: string;
  menuClassName?: string;
}

const ITEM_SELECTOR = '[role^="menuitem"]:not([aria-disabled="true"])';

function MenuList({ items, label, header, close }: { items: readonly DropdownEntry[]; label: string; header?: ReactNode; close: () => void }) {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(ITEM_SELECTOR)?.focus();
  }, []);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const nodes = Array.from(listRef.current?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? []);
    if (nodes.length === 0) return;
    const index = nodes.indexOf(document.activeElement as HTMLElement);
    let next: number | null = null;
    if (event.key === "ArrowDown") next = (index + 1) % nodes.length;
    if (event.key === "ArrowUp") next = (index - 1 + nodes.length) % nodes.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = nodes.length - 1;
    if (next !== null) {
      event.preventDefault();
      nodes[next]?.focus();
    }
  };

  const itemClass = (danger?: boolean, disabled?: boolean) =>
    cn(
      "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm outline-none transition-colors",
      "hover:bg-muted focus-visible:bg-muted",
      danger ? "text-danger" : "text-foreground",
      disabled && "cursor-not-allowed opacity-50 hover:bg-transparent",
    );

  return (
    <div>
      {header && <div className="border-b border-border px-3 py-2.5">{header}</div>}
      <div ref={listRef} role="menu" aria-label={label} onKeyDown={onKeyDown} className="p-1.5">
        {items.map((entry) => {
          if (entry.type === "separator") return <div key={entry.id} role="separator" className="-mx-1.5 my-1.5 h-px bg-border" />;
          if (entry.type === "label")
            return (
              <div key={entry.id} className="px-2.5 pt-1.5 pb-1 text-xs font-medium text-muted-foreground">
                {entry.label}
              </div>
            );

          const Icon = entry.icon;
          const role = entry.checked === undefined ? "menuitem" : "menuitemradio";
          const content = (
            <>
              {Icon && <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />}
              <span className="flex-1 truncate">{entry.label}</span>
              {entry.shortcut && <span className="text-xs text-muted-foreground">{entry.shortcut}</span>}
              {entry.checked && <Check className="size-4 text-primary" aria-hidden="true" />}
            </>
          );

          if (entry.href && !entry.disabled) {
            return (
              <Link
                key={entry.id}
                href={entry.href}
                role={role}
                tabIndex={-1}
                className={itemClass(entry.danger)}
                onClick={() => {
                  entry.onSelect?.();
                  close();
                }}
              >
                {content}
              </Link>
            );
          }

          return (
            <button
              key={entry.id}
              type="button"
              role={role}
              tabIndex={-1}
              aria-checked={entry.checked}
              aria-disabled={entry.disabled || undefined}
              className={itemClass(entry.danger, entry.disabled)}
              onClick={() => {
                if (entry.disabled) return;
                entry.onSelect?.();
                close();
              }}
            >
              {content}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Accessible action menu (arrow keys, Home/End, Escape, outside click). */
export function Dropdown({ trigger, triggerLabel, triggerClassName, items, header, align = "end", className, menuClassName }: DropdownProps) {
  return (
    <Popover
      trigger={trigger}
      triggerLabel={triggerLabel}
      triggerClassName={triggerClassName}
      align={align}
      popupRole="menu"
      className={className}
      panelClassName={cn("w-56", menuClassName)}
    >
      {({ close }) => <MenuList items={items} label={triggerLabel} header={header} close={close} />}
    </Popover>
  );
}

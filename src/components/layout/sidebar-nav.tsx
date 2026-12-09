"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Tooltip } from "@/components/ui/tooltip";
import { findNavMatch, navigationGroups } from "@/config";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/store/ui.store";

export interface SidebarNavProps {
  /** href of the active item, or null when unknown (e.g. Suspense fallback). */
  activeHref: string | null;
  /** "desktop" supports the collapsed icon rail; "drawer" is always expanded. */
  mode: "desktop" | "drawer";
  onNavigate?: () => void;
}

export function SidebarNav({ activeHref, mode, onNavigate }: SidebarNavProps) {
  const collapsedGroups = useUiStore((state) => state.collapsedGroups);
  const toggleGroup = useUiStore((state) => state.toggleGroup);
  const sidebarCollapsed = useUiStore((state) => state.sidebarCollapsed);
  const rail = mode === "desktop";
  const showTooltips = rail && sidebarCollapsed;

  return (
    <nav aria-label="Main navigation" className="flex flex-col gap-1">
      {navigationGroups.map((group, index) => {
        const groupCollapsed = Boolean(collapsedGroups[group.id]);
        const listId = `nav-group-${mode}-${group.id}`;
        return (
          <div key={group.id} className={cn(index > 0 && "pt-3", rail && index > 0 && "lg:sidebar-collapsed:pt-2")}>
            {rail && index > 0 && (
              <div className="mx-auto mb-2 hidden h-px w-6 bg-border lg:sidebar-collapsed:block" aria-hidden="true" />
            )}
            <button
              type="button"
              aria-expanded={!groupCollapsed}
              aria-controls={listId}
              onClick={() => toggleGroup(group.id)}
              className={cn(
                "flex w-full items-center justify-between rounded-md px-3 py-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase",
                "hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary",
                rail && "lg:sidebar-collapsed:hidden",
              )}
            >
              {group.title}
              <ChevronDown className={cn("size-3.5 transition-transform", groupCollapsed && "-rotate-90")} aria-hidden="true" />
            </button>
            <ul
              id={listId}
              className={cn(
                "mt-1 flex flex-col gap-0.5",
                groupCollapsed && "hidden",
                rail && groupCollapsed && "lg:sidebar-collapsed:flex",
              )}
            >
              {group.items.map((item) => {
                const active = item.href === activeHref;
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Tooltip content={item.title} side="right" disabled={!showTooltips} decorative>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        onClick={onNavigate}
                        className={cn(
                          "group relative flex h-9 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
                          "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary",
                          active
                            ? "bg-accent text-accent-foreground"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground",
                          rail && "lg:sidebar-collapsed:justify-center lg:sidebar-collapsed:px-0",
                        )}
                      >
                        {active && (
                          <span className="absolute top-1.5 bottom-1.5 left-0 w-0.5 rounded-full bg-primary" aria-hidden="true" />
                        )}
                        <Icon
                          className={cn("size-[18px] shrink-0", active ? "text-primary" : "text-muted-foreground group-hover:text-foreground")}
                          aria-hidden="true"
                        />
                        <span className={cn("flex-1 truncate", rail && "lg:sidebar-collapsed:sr-only")}>{item.title}</span>
                        {!item.enabled && (
                          <Badge size="sm" className={cn("opacity-80", rail && "lg:sidebar-collapsed:hidden")}>
                            Soon
                          </Badge>
                        )}
                      </Link>
                    </Tooltip>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

/** Reads the pathname to highlight the active item. Wrap in <Suspense>. */
export function SidebarNavWithPathname(props: Omit<SidebarNavProps, "activeHref">) {
  const pathname = usePathname();
  return <SidebarNav {...props} activeHref={findNavMatch(pathname)?.item.href ?? null} />;
}

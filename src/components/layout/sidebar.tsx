"use client";

import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Suspense } from "react";
import { useUiStore } from "@/store/ui.store";
import { cn } from "@/lib/utils";
import { Brand } from "./brand";
import { SidebarNav, SidebarNavWithPathname } from "./sidebar-nav";

/** Desktop sidebar (lg+). Width follows `data-sidebar` on <html>, set before paint. */
export function Sidebar() {
  const collapsed = useUiStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);

  return (
    <aside
      className={cn(
        "sticky top-0 z-40 hidden h-dvh shrink-0 flex-col border-r border-border bg-card transition-[width] duration-200 lg:flex",
        "w-64 lg:sidebar-collapsed:w-[72px]",
      )}
    >
      <div className="flex h-16 shrink-0 items-center border-b border-border px-5 lg:sidebar-collapsed:justify-center lg:sidebar-collapsed:px-0">
        <Brand collapsible />
      </div>

      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-3 py-4">
        <Suspense fallback={<SidebarNav mode="desktop" activeHref={null} />}>
          <SidebarNavWithPathname mode="desktop" />
        </Suspense>
      </div>

      <div className="shrink-0 border-t border-border p-3">
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-pressed={collapsed}
          className={cn(
            "flex h-9 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors",
            "hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary",
            "lg:sidebar-collapsed:justify-center lg:sidebar-collapsed:px-0",
          )}
        >
          <PanelLeftOpen className="hidden size-[18px] lg:sidebar-collapsed:block" aria-hidden="true" />
          <PanelLeftClose className="size-[18px] lg:sidebar-collapsed:hidden" aria-hidden="true" />
          <span className="lg:sidebar-collapsed:sr-only">Collapse</span>
        </button>
      </div>
    </aside>
  );
}

"use client";

import { Suspense, useEffect } from "react";
import { Drawer } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { useUiStore } from "@/store/ui.store";
import { Brand } from "./brand";
import { SidebarNav, SidebarNavWithPathname } from "./sidebar-nav";

/** Navigation drawer for viewports below lg. */
export function MobileNav() {
  const open = useUiStore((state) => state.mobileNavOpen);
  const setOpen = useUiStore((state) => state.setMobileNavOpen);

  // Close the drawer if the viewport grows to desktop size.
  useEffect(() => {
    const media = window.matchMedia("(min-width: 64rem)");
    const onChange = (event: MediaQueryListEvent) => event.matches && setOpen(false);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [setOpen]);

  const close = () => setOpen(false);

  return (
    <Drawer open={open} onOpenChange={setOpen} title="Navigation" side="left" size="sm" hideHeader className="lg:hidden">
      <div className="flex h-16 items-center justify-between border-b border-border px-5">
        <Brand />
        <Button variant="ghost" size="icon-sm" aria-label="Close navigation" onClick={close} data-autofocus>
          <X className="size-4" aria-hidden="true" />
        </Button>
      </div>
      <div className="px-3 py-4">
        <Suspense fallback={<SidebarNav mode="drawer" activeHref={null} onNavigate={close} />}>
          <SidebarNavWithPathname mode="drawer" onNavigate={close} />
        </Suspense>
      </div>
    </Drawer>
  );
}

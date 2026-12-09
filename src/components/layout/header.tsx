"use client";

import { Menu } from "lucide-react";
import { Suspense } from "react";
import { useUiStore } from "@/store/ui.store";
import { AiWorkerIndicator } from "./ai-worker-indicator";
import { BreadcrumbTrail, Breadcrumbs } from "./breadcrumbs";
import { GlobalSearchTrigger } from "./global-search";
import { headerIconButton } from "./header-icon-button";
import { NotificationsDropdown } from "./notifications-dropdown";
import { ProfileDropdown } from "./profile-dropdown";
import { ThemeSwitcher } from "./theme-switcher";

export function Header() {
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen);

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-card/85 px-4 backdrop-blur-md supports-[backdrop-filter]:bg-card/70 sm:px-6 lg:px-8">
      <button type="button" onClick={() => setMobileNavOpen(true)} aria-label="Open navigation" className={`${headerIconButton} -ml-1 lg:hidden`}>
        <Menu className="size-5" aria-hidden="true" />
      </button>

      <Suspense fallback={<BreadcrumbTrail items={[]} className="flex-1" />}>
        <Breadcrumbs className="flex-1" />
      </Suspense>

      <div className="flex flex-1 justify-end md:justify-center">
        <GlobalSearchTrigger />
      </div>

      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <AiWorkerIndicator />
        <ThemeSwitcher />
        <NotificationsDropdown />
        <div className="mx-1 hidden h-6 w-px bg-border sm:block" aria-hidden="true" />
        <ProfileDropdown />
      </div>
    </header>
  );
}

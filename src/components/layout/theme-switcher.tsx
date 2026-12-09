"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { Dropdown, type DropdownEntry } from "@/components/ui/dropdown";
import { useThemeStore } from "@/store/theme.store";
import { headerIconButton } from "./header-icon-button";

/** Compact theme menu for the header (Light / Dark / System). */
export function ThemeSwitcher() {
  const preference = useThemeStore((state) => state.preference);
  const resolved = useThemeStore((state) => state.resolved);
  const hydrated = useThemeStore((state) => state.hydrated);
  const setPreference = useThemeStore((state) => state.setPreference);

  const items: DropdownEntry[] = [
    { type: "item", id: "light", label: "Light", icon: Sun, checked: hydrated && preference === "light", onSelect: () => setPreference("light") },
    { type: "item", id: "dark", label: "Dark", icon: Moon, checked: hydrated && preference === "dark", onSelect: () => setPreference("dark") },
    { type: "item", id: "system", label: "System", icon: Monitor, checked: hydrated && preference === "system", onSelect: () => setPreference("system") },
  ];

  return (
    <Dropdown
      triggerLabel="Change theme"
      triggerClassName={headerIconButton}
      menuClassName="w-40"
      items={items}
      trigger={
        <>
          <Sun className="size-[18px] dark:hidden" aria-hidden="true" />
          <Moon className="hidden size-[18px] dark:block" aria-hidden="true" />
          <span className="sr-only">Current theme: {hydrated ? resolved : "system"}</span>
        </>
      }
    />
  );
}

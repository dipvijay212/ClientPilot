"use client";

import { ChevronDown, CreditCard, LifeBuoy, LogOut, Settings, User } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Dropdown, type DropdownEntry } from "@/components/ui/dropdown";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth.store";

/** Signed-in user menu. */
export function ProfileDropdown() {
  const session = useAuthStore((state) => state.session);
  const logout = useAuthStore((state) => state.logout);
  if (!session) return null;
  const { user } = session;

  const items: DropdownEntry[] = [
    { type: "item", id: "profile", label: "Profile", icon: User, href: "/settings" },
    { type: "item", id: "settings", label: "Settings", icon: Settings, href: "/settings" },
    { type: "item", id: "billing", label: "Payments", icon: CreditCard, href: "/payments" },
    { type: "item", id: "help", label: "Help & support", icon: LifeBuoy, onSelect: () => toast.info("Help center is coming soon.") },
    { type: "separator", id: "sep" },
    {
      type: "item",
      id: "sign-out",
      label: "Sign out",
      icon: LogOut,
      danger: true,
      // AuthGuard redirects to /login?reason=signed-out once the session is cleared.
      onSelect: () => void logout("signed-out"),
    },
  ];

  return (
    <Dropdown
      triggerLabel={`Account menu for ${user.name}`}
      triggerClassName={cn(
        "flex items-center gap-2 rounded-lg p-1 transition-colors hover:bg-muted aria-expanded:bg-muted sm:pr-2",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
      )}
      menuClassName="w-64"
      items={items}
      header={
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            {session.mode === "demo" && (
              <Badge tone="warning" size="sm">
                Demo
              </Badge>
            )}
          </div>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </div>
      }
      trigger={
        <>
          <Avatar name={user.name} src={user.avatarUrl} size="sm" />
          <span className="hidden text-left xl:block">
            <span className="block max-w-32 truncate text-sm leading-tight font-medium">{user.name}</span>
            <span className="block max-w-32 truncate text-xs leading-tight text-muted-foreground">
              {session.mode === "demo" ? "Admin · Demo mode" : "Admin"}
            </span>
          </span>
          <ChevronDown className="hidden size-4 text-muted-foreground sm:block" aria-hidden="true" />
        </>
      }
    />
  );
}

"use client";

import { Bell, BellOff, Bot, CheckCheck, CreditCard, Info, ListTodo, UserPlus, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Popover } from "@/components/ui/popover";
import { formatRelative } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { mockNotifications, rebaseMockDates } from "@/mocks";
import type { AppNotification, NotificationType } from "@/types";
import { headerIconButton } from "./header-icon-button";

const ICONS: Record<NotificationType, { icon: LucideIcon; className: string }> = {
  lead: { icon: UserPlus, className: "bg-accent text-primary" },
  payment: { icon: CreditCard, className: "bg-warning/10 text-warning" },
  task: { icon: ListTodo, className: "bg-info/10 text-info" },
  ai: { icon: Bot, className: "bg-success/10 text-success" },
  system: { icon: Info, className: "bg-muted text-muted-foreground" },
};

/** Header notifications. Uses mock data until a notifications service exists. */
export function NotificationsDropdown() {
  const [notifications, setNotifications] = useState<AppNotification[]>(() => rebaseMockDates(mockNotifications));
  const unread = notifications.filter((notification) => !notification.read).length;

  const markRead = (id: string) =>
    setNotifications((items) => items.map((item) => (item.id === id ? { ...item, read: true } : item)));
  const markAllRead = () => setNotifications((items) => items.map((item) => ({ ...item, read: true })));

  return (
    <Popover
      triggerLabel={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
      triggerClassName={headerIconButton}
      panelClassName="w-[22rem]"
      trigger={
        <>
          <Bell className="size-[18px]" aria-hidden="true" />
          {unread > 0 && (
            <span
              aria-hidden="true"
              className="absolute top-1 right-1 inline-flex min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] leading-4 font-semibold text-white ring-2 ring-card"
            >
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </>
      }
    >
      {({ close }) => (
        <div>
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <h2 className="text-sm font-semibold">Notifications</h2>
            {unread > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 rounded text-xs font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary"
              >
                <CheckCheck className="size-3.5" aria-hidden="true" />
                Mark all as read
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-4 py-10 text-sm text-muted-foreground">
              <BellOff className="size-6" aria-hidden="true" />
              You&apos;re all caught up
            </div>
          ) : (
            <ul className="scrollbar-thin max-h-96 divide-y divide-border overflow-y-auto">
              {notifications.map((notification) => {
                const { icon: Icon, className } = ICONS[notification.type];
                const body = (
                  <>
                    <span className={cn("inline-flex size-8 shrink-0 items-center justify-center rounded-full", className)}>
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className={cn("truncate text-sm", notification.read ? "font-medium text-foreground" : "font-semibold text-foreground")}>
                          {notification.title}
                        </span>
                        {!notification.read && (
                          <>
                            <span className="size-2 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                            <span className="sr-only">(unread)</span>
                          </>
                        )}
                      </span>
                      <span className="mt-0.5 line-clamp-2 block text-xs text-muted-foreground">{notification.message}</span>
                      <time dateTime={notification.createdAt} className="mt-1 block text-[11px] text-muted-foreground/80">
                        {formatRelative(notification.createdAt)}
                      </time>
                    </span>
                  </>
                );
                const itemClass = cn(
                  "flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:outline-none",
                  !notification.read && "bg-accent/40",
                );
                return (
                  <li key={notification.id}>
                    {notification.href ? (
                      <Link
                        href={notification.href}
                        className={itemClass}
                        onClick={() => {
                          markRead(notification.id);
                          close();
                        }}
                      >
                        {body}
                      </Link>
                    ) : (
                      <button type="button" className={itemClass} onClick={() => markRead(notification.id)}>
                        {body}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          <div className="border-t border-border p-2">
            <Link
              href="/inbox"
              onClick={close}
              className="block rounded-lg px-3 py-2 text-center text-sm font-medium text-primary hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary"
            >
              Open inbox
            </Link>
          </div>
        </div>
      )}
    </Popover>
  );
}

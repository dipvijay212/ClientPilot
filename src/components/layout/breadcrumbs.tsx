"use client";

import { ChevronRight, House } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getBreadcrumbs } from "@/config";
import { cn } from "@/lib/utils";
import type { BreadcrumbItem } from "@/types";

export function BreadcrumbTrail({ items, className }: { items: readonly BreadcrumbItem[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={cn("min-w-0", className)}>
      <ol className="flex min-w-0 items-center gap-1.5 text-sm">
        <li className="hidden shrink-0 items-center sm:flex">
          <Link
            href="/dashboard"
            className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
          >
            <House className="size-4" aria-hidden="true" />
            <span className="sr-only">Home</span>
          </Link>
        </li>
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className={cn("min-w-0 items-center gap-1.5", last ? "flex" : "hidden sm:flex")}>
              <ChevronRight className="hidden size-3.5 shrink-0 text-muted-foreground/70 sm:block" aria-hidden="true" />
              {item.href && !last ? (
                <Link href={item.href} className="truncate text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary">
                  {item.label}
                </Link>
              ) : (
                <span
                  className={cn("truncate", last ? "font-semibold text-foreground" : "text-muted-foreground")}
                  aria-current={last ? "page" : undefined}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Breadcrumbs derived from the current route. Wrap in <Suspense>. */
export function Breadcrumbs({ className }: { className?: string }) {
  const pathname = usePathname();
  return <BreadcrumbTrail items={getBreadcrumbs(pathname)} className={className} />;
}

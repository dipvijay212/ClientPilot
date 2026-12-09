import { ArrowLeft, Construction } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { getNavItem } from "@/config";

export function placeholderMetadata(href: string): Metadata {
  const { item } = getNavItem(href);
  return { title: item.title, description: item.description };
}

/** Temporary page body for modules whose features are not built yet. */
export function RoutePlaceholder({ href }: { href: string }) {
  const { item, group } = getNavItem(href);
  const Icon = item.icon;

  return (
    <>
      <PageHeader
        title={item.title}
        description={item.description}
        badge={<Badge tone="primary">{group.title}</Badge>}
      />
      <EmptyState
        icon={Icon}
        title={`${item.title} is coming soon`}
        description="This module's layout and navigation are ready. Its features will be built in an upcoming phase."
        action={
          href === "/dashboard" ? (
            <Badge tone="warning" dot>
              <Construction className="size-3" aria-hidden="true" />
              Under construction
            </Badge>
          ) : (
            <Link href="/dashboard" className={buttonStyles({ variant: "outline", size: "sm" })}>
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to dashboard
            </Link>
          )
        }
        className="min-h-[50dvh]"
      />
    </>
  );
}

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface SectionCardProps {
  title: string;
  description?: ReactNode;
  badge?: ReactNode;
  /** "View all" target. */
  href?: string;
  hrefLabel?: string;
  /** Extra content in the header (right side), e.g. a total. */
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

/** Dashboard panel: heading row with optional "View all" link, then content. */
export function SectionCard({ title, description, badge, href, hrefLabel = "View all", aside, children, className, bodyClassName }: SectionCardProps) {
  const headingId = `section-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <Card as="section" aria-labelledby={headingId} className={cn("flex min-w-0 flex-col", className)}>
      <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id={headingId} className="text-base font-semibold tracking-tight">
              {title}
            </h2>
            {badge}
          </div>
          {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {aside}
          {href && (
            <Link
              href={href}
              className="inline-flex items-center gap-1 rounded text-sm font-medium whitespace-nowrap text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {hrefLabel}
              <ArrowRight className="size-3.5" aria-hidden="true" />
              <span className="sr-only">: {title}</span>
            </Link>
          )}
        </div>
      </div>
      <div className={cn("min-h-0 flex-1 px-5 pb-5", bodyClassName)}>{children}</div>
    </Card>
  );
}

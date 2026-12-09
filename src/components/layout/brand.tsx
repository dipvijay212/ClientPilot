import { Sparkles } from "lucide-react";
import Link from "next/link";
import { appConfig } from "@/config";
import { cn } from "@/lib/utils";

/** Logo + product name. The name hides when the desktop sidebar is collapsed. */
export function Brand({ className, collapsible = false }: { className?: string; collapsible?: boolean }) {
  return (
    <Link
      href="/dashboard"
      className={cn(
        "flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
        className,
      )}
    >
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
        <Sparkles className="size-[18px]" aria-hidden="true" />
      </span>
      <span className={cn("truncate text-[15px] font-semibold tracking-tight", collapsible && "lg:sidebar-collapsed:sr-only")}>
        {appConfig.name}
      </span>
    </Link>
  );
}

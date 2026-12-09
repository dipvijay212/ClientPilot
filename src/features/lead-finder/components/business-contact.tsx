import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

/** External link to a business website. Never follows for the click handler of the parent row. */
export function WebsiteLink({ url, className }: { url: string; className?: string }) {
  const label = url.replace(/^https?:\/\//, "").replace(/\/$/, "");
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer nofollow"
      onClick={(event) => event.stopPropagation()}
      className={cn("inline-flex max-w-full items-center gap-1 text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary", className)}
    >
      <span className="truncate">{label}</span>
      <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

export function NotListed({ label = "Not listed" }: { label?: string }) {
  return <span className="text-muted-foreground">{label}</span>;
}

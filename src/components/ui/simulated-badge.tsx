import { FlaskConical } from "lucide-react";
import { Badge } from "./badge";

/** Marks data or status that is simulated in demo mode. */
export function SimulatedBadge({ label = "Simulated", title = "Generated mock data. Not a live system." }: { label?: string; title?: string }) {
  return (
    <Badge tone="neutral" size="sm" title={title}>
      <FlaskConical className="size-3" aria-hidden="true" />
      {label}
    </Badge>
  );
}

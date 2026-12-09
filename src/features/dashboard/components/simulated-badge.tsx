import { FlaskConical } from "lucide-react";
import { Badge } from "@/components/ui/badge";

/** Marks data or status that is simulated in demo mode. */
export function SimulatedBadge({ label = "Simulated" }: { label?: string }) {
  return (
    <Badge tone="neutral" size="sm" title="Generated mock data. Not a live system.">
      <FlaskConical className="size-3" aria-hidden="true" />
      {label}
    </Badge>
  );
}

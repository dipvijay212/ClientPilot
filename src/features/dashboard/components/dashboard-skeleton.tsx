import { Card } from "@/components/ui/card";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

function PanelSkeleton({ className, chart = false }: { className?: string; chart?: boolean }) {
  return (
    <Card className={cn("p-5", className)}>
      <Skeleton className="h-5 w-40" />
      <Skeleton className="mt-2 h-3.5 w-56" />
      {chart ? <Skeleton className="mt-6 h-56 w-full" /> : <SkeletonText lines={5} className="mt-6" />}
    </Card>
  );
}

/** First-load placeholder that mirrors the dashboard grid (no layout jump). */
export function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="grid gap-6 xl:grid-cols-3">
        <PanelSkeleton chart className="xl:col-span-2" />
        <PanelSkeleton chart />
      </div>
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <PanelSkeleton chart />
        <PanelSkeleton chart />
        <PanelSkeleton chart />
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <PanelSkeleton className="xl:col-span-2" />
        <PanelSkeleton />
      </div>
    </div>
  );
}

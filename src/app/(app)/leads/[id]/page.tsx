import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { LeadDetailView } from "@/features/leads";

export const metadata: Metadata = {
  title: "Lead details",
  description: "Lead details, activity, proposals and website audits.",
};

/** Route params are request-time data with Cache Components, so they are read inside Suspense. */
async function LeadDetailRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <LeadDetailView leadId={decodeURIComponent(id)} />;
}

function LeadDetailFallback() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading lead">
      <Skeleton className="h-10 w-72" />
      <Skeleton className="h-24 w-full" />
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-80 lg:col-span-2" />
        <Skeleton className="h-80" />
      </div>
    </div>
  );
}

export default function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LeadDetailFallback />}>
      <LeadDetailRoute params={params} />
    </Suspense>
  );
}

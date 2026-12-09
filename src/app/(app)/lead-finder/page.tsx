import { placeholderMetadata, RoutePlaceholder } from "@/components/layout/route-placeholder";

export const metadata = placeholderMetadata("/lead-finder");

export default function Page() {
  return <RoutePlaceholder href="/lead-finder" />;
}

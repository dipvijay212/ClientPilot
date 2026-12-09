import { placeholderMetadata, RoutePlaceholder } from "@/components/layout/route-placeholder";

export const metadata = placeholderMetadata("/system-health");

export default function Page() {
  return <RoutePlaceholder href="/system-health" />;
}

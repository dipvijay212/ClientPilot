import { placeholderMetadata, RoutePlaceholder } from "@/components/layout/route-placeholder";

export const metadata = placeholderMetadata("/automations");

export default function Page() {
  return <RoutePlaceholder href="/automations" />;
}

import { placeholderMetadata, RoutePlaceholder } from "@/components/layout/route-placeholder";

export const metadata = placeholderMetadata("/leads");

export default function Page() {
  return <RoutePlaceholder href="/leads" />;
}

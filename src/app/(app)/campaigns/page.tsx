import { placeholderMetadata, RoutePlaceholder } from "@/components/layout/route-placeholder";

export const metadata = placeholderMetadata("/campaigns");

export default function Page() {
  return <RoutePlaceholder href="/campaigns" />;
}

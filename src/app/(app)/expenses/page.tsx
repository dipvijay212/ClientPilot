import { placeholderMetadata, RoutePlaceholder } from "@/components/layout/route-placeholder";

export const metadata = placeholderMetadata("/expenses");

export default function Page() {
  return <RoutePlaceholder href="/expenses" />;
}

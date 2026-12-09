import { placeholderMetadata, RoutePlaceholder } from "@/components/layout/route-placeholder";

export const metadata = placeholderMetadata("/inbox");

export default function Page() {
  return <RoutePlaceholder href="/inbox" />;
}

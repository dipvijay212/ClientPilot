import { placeholderMetadata, RoutePlaceholder } from "@/components/layout/route-placeholder";

export const metadata = placeholderMetadata("/proposals");

export default function Page() {
  return <RoutePlaceholder href="/proposals" />;
}

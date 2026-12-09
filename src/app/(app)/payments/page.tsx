import { placeholderMetadata, RoutePlaceholder } from "@/components/layout/route-placeholder";

export const metadata = placeholderMetadata("/payments");

export default function Page() {
  return <RoutePlaceholder href="/payments" />;
}

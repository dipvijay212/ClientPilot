import { placeholderMetadata, RoutePlaceholder } from "@/components/layout/route-placeholder";

export const metadata = placeholderMetadata("/settings");

export default function Page() {
  return <RoutePlaceholder href="/settings" />;
}

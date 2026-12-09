import { placeholderMetadata, RoutePlaceholder } from "@/components/layout/route-placeholder";

export const metadata = placeholderMetadata("/reports");

export default function Page() {
  return <RoutePlaceholder href="/reports" />;
}

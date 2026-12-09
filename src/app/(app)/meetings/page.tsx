import { placeholderMetadata, RoutePlaceholder } from "@/components/layout/route-placeholder";

export const metadata = placeholderMetadata("/meetings");

export default function Page() {
  return <RoutePlaceholder href="/meetings" />;
}

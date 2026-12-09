import { placeholderMetadata, RoutePlaceholder } from "@/components/layout/route-placeholder";

export const metadata = placeholderMetadata("/clients");

export default function Page() {
  return <RoutePlaceholder href="/clients" />;
}

import { placeholderMetadata, RoutePlaceholder } from "@/components/layout/route-placeholder";

export const metadata = placeholderMetadata("/invoices");

export default function Page() {
  return <RoutePlaceholder href="/invoices" />;
}

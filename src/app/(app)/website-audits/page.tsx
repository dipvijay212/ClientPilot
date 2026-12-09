import { placeholderMetadata, RoutePlaceholder } from "@/components/layout/route-placeholder";

export const metadata = placeholderMetadata("/website-audits");

export default function Page() {
  return <RoutePlaceholder href="/website-audits" />;
}

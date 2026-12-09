import { placeholderMetadata, RoutePlaceholder } from "@/components/layout/route-placeholder";

export const metadata = placeholderMetadata("/pipeline");

export default function Page() {
  return <RoutePlaceholder href="/pipeline" />;
}

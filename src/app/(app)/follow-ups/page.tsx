import { placeholderMetadata, RoutePlaceholder } from "@/components/layout/route-placeholder";

export const metadata = placeholderMetadata("/follow-ups");

export default function Page() {
  return <RoutePlaceholder href="/follow-ups" />;
}

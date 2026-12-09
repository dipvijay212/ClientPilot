import { placeholderMetadata, RoutePlaceholder } from "@/components/layout/route-placeholder";

export const metadata = placeholderMetadata("/ai-agents");

export default function Page() {
  return <RoutePlaceholder href="/ai-agents" />;
}

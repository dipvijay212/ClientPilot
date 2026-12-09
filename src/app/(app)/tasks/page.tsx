import { placeholderMetadata, RoutePlaceholder } from "@/components/layout/route-placeholder";

export const metadata = placeholderMetadata("/tasks");

export default function Page() {
  return <RoutePlaceholder href="/tasks" />;
}

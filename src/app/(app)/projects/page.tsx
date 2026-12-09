import { placeholderMetadata, RoutePlaceholder } from "@/components/layout/route-placeholder";

export const metadata = placeholderMetadata("/projects");

export default function Page() {
  return <RoutePlaceholder href="/projects" />;
}

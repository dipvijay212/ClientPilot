import type { Metadata } from "next";
import { LeadFinderView } from "@/features/lead-finder";

export const metadata: Metadata = {
  title: "Lead Finder",
  description: "Discover businesses that may need a website, redesign, SEO or custom software.",
};

export default function LeadFinderPage() {
  return <LeadFinderView />;
}

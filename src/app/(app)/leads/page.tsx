import type { Metadata } from "next";
import { LeadsView } from "@/features/leads";

export const metadata: Metadata = {
  title: "All Leads",
  description: "Capture, score and qualify prospects.",
};

export default function LeadsPage() {
  return <LeadsView />;
}

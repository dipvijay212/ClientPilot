import type { Metadata } from "next";
import { DashboardView } from "@/features/dashboard";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Revenue, pipeline and activity at a glance.",
};

export default function DashboardPage() {
  return <DashboardView />;
}

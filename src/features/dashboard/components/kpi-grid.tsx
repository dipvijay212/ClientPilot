import { BadgeCheck, Bot, Building2, FolderKanban, Receipt, Send, ThumbsUp, UserPlus, Users, Wallet, type LucideIcon } from "lucide-react";
import { StatCard } from "@/components/ui/stat-card";
import { formatCurrency } from "@/lib/utils";
import type { DashboardKpis, KpiMetric } from "../types";

interface KpiDefinition {
  key: keyof DashboardKpis;
  label: string;
  icon: LucideIcon;
  href: string;
  format?: (value: number) => string;
  invertTrend?: boolean;
}

const KPIS: readonly KpiDefinition[] = [
  { key: "totalLeads", label: "Total leads", icon: Users, href: "/leads" },
  { key: "newLeadsToday", label: "New leads today", icon: UserPlus, href: "/leads" },
  { key: "qualifiedLeads", label: "Qualified leads", icon: BadgeCheck, href: "/leads" },
  { key: "proposalsSent", label: "Proposals sent", icon: Send, href: "/proposals" },
  { key: "interestedLeads", label: "Interested leads", icon: ThumbsUp, href: "/leads" },
  { key: "convertedClients", label: "Converted clients", icon: Building2, href: "/clients" },
  { key: "activeProjects", label: "Active projects", icon: FolderKanban, href: "/projects" },
  { key: "monthlyRevenue", label: "Monthly revenue", icon: Wallet, href: "/payments", format: (value) => formatCurrency(value) },
  { key: "pendingPayments", label: "Pending payments", icon: Receipt, href: "/invoices", format: (value) => formatCurrency(value) },
  { key: "aiTasksPending", label: "AI tasks pending", icon: Bot, href: "/ai-agents" },
];

function hintFor(metric: KpiMetric): string | undefined {
  if (metric.change === undefined && metric.changeLabel?.startsWith("no ")) return metric.hint ? `${metric.hint} · ${metric.changeLabel}` : metric.changeLabel;
  return metric.hint;
}

export function KpiGrid({ kpis, loading }: { kpis?: DashboardKpis; loading?: boolean }) {
  return (
    <section aria-label="Key metrics" className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
      {KPIS.map((definition) => {
        const metric = kpis?.[definition.key];
        return (
          <StatCard
            key={definition.key}
            label={definition.label}
            icon={definition.icon}
            href={definition.href}
            loading={loading || !metric}
            value={metric ? (definition.format ?? ((value: number) => value.toLocaleString()))(metric.value) : ""}
            change={metric?.change}
            changeLabel={metric?.changeLabel}
            invertTrend={definition.invertTrend}
            hint={metric ? hintFor(metric) : undefined}
          />
        );
      })}
    </section>
  );
}

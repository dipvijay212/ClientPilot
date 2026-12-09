import {
  Activity,
  Bot,
  Building2,
  CalendarClock,
  CalendarDays,
  ChartColumn,
  CreditCard,
  FilePen,
  FileText,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  ListTodo,
  Megaphone,
  Radar,
  Receipt,
  ScanSearch,
  Settings,
  SquareKanban,
  Users,
  Workflow,
} from "lucide-react";
import type { BreadcrumbItem, NavGroup, NavItem } from "@/types";

/** Sidebar structure. Every href has a route under src/app/(app). */
export const navigationGroups: NavGroup[] = [
  {
    id: "overview",
    title: "Overview",
    items: [
      { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard, description: "Revenue, pipeline and activity at a glance.", enabled: true },
    ],
  },
  {
    id: "acquisition",
    title: "Client Acquisition",
    items: [
      { title: "Lead Finder", href: "/lead-finder", icon: Radar, description: "Discover businesses that need a better website.", enabled: false },
      { title: "All Leads", href: "/leads", icon: Users, description: "Capture, score and qualify prospects.", enabled: false },
      { title: "Website Audits", href: "/website-audits", icon: ScanSearch, description: "Audit prospect websites for performance, SEO and UX issues.", enabled: false },
      { title: "Sales Pipeline", href: "/pipeline", icon: SquareKanban, description: "Move deals through a drag-and-drop pipeline.", enabled: false },
    ],
  },
  {
    id: "outreach",
    title: "Outreach",
    items: [
      { title: "Proposals", href: "/proposals", icon: FilePen, description: "Draft, send and track project proposals.", enabled: false },
      { title: "Campaigns", href: "/campaigns", icon: Megaphone, description: "Run personalised outreach sequences.", enabled: false },
      { title: "Inbox", href: "/inbox", icon: Inbox, description: "Replies and conversations in one place.", enabled: false },
      { title: "Follow-ups", href: "/follow-ups", icon: CalendarClock, description: "Never miss a follow-up with a prospect.", enabled: false },
    ],
  },
  {
    id: "management",
    title: "Management",
    items: [
      { title: "Clients", href: "/clients", icon: Building2, description: "Client CRM with history and lifetime value.", enabled: false },
      { title: "Projects", href: "/projects", icon: FolderKanban, description: "Track delivery, budgets and deadlines.", enabled: false },
      { title: "Tasks", href: "/tasks", icon: ListTodo, description: "Kanban board for follow-ups and to-dos.", enabled: false },
      { title: "Meetings", href: "/meetings", icon: CalendarDays, description: "Schedule calls and keep meeting notes.", enabled: false },
    ],
  },
  {
    id: "finance",
    title: "Finance",
    items: [
      { title: "Invoices", href: "/invoices", icon: FileText, description: "Create invoices and track their status.", enabled: false },
      { title: "Payments", href: "/payments", icon: CreditCard, description: "Record and reconcile incoming payments.", enabled: false },
      { title: "Expenses", href: "/expenses", icon: Receipt, description: "Track business expenses and tools.", enabled: false },
    ],
  },
  {
    id: "system",
    title: "System",
    items: [
      { title: "AI Agents", href: "/ai-agents", icon: Bot, description: "Configure the AI agents that work for you.", enabled: false },
      { title: "Automations", href: "/automations", icon: Workflow, description: "Trigger-based workflows across the app.", enabled: false },
      { title: "System Health", href: "/system-health", icon: Activity, description: "Status of workers, queues and integrations.", enabled: false },
      { title: "Reports", href: "/reports", icon: ChartColumn, description: "Revenue, conversion and activity reports.", enabled: false },
      { title: "Settings", href: "/settings", icon: Settings, description: "Profile, preferences and data.", enabled: false },
    ],
  },
];

/** Flat list of every navigation item, in sidebar order. */
export const mainNavigation: NavItem[] = navigationGroups.flatMap((group) => group.items);

export interface NavMatch {
  group: NavGroup;
  item: NavItem;
}

/**
 * Find the navigation entry for a pathname. The longest matching href wins,
 * so nested routes (e.g. /leads/123) resolve to their parent item.
 */
export function findNavMatch(pathname: string | null): NavMatch | null {
  if (!pathname) return null;
  let best: NavMatch | null = null;
  for (const group of navigationGroups) {
    for (const item of group.items) {
      const matches = pathname === item.href || pathname.startsWith(`${item.href}/`);
      if (matches && (!best || item.href.length > best.item.href.length)) {
        best = { group, item };
      }
    }
  }
  return best;
}

export function getNavItem(href: string): NavMatch {
  const match = findNavMatch(href);
  if (!match) throw new Error(`No navigation item registered for "${href}".`);
  return match;
}

export function getBreadcrumbs(pathname: string | null): BreadcrumbItem[] {
  const match = findNavMatch(pathname);
  if (!match) return [{ label: "Home", href: "/dashboard" }];
  const crumbs: BreadcrumbItem[] = [{ label: match.group.title }];
  crumbs.push(
    pathname === match.item.href
      ? { label: match.item.title }
      : { label: match.item.title, href: match.item.href },
  );
  return crumbs;
}

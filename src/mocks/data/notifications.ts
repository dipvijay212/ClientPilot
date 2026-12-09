import type { AppNotification } from "@/types";

export const mockNotifications: AppNotification[] = [
  { id: "ntf_001", type: "lead", title: "New lead captured", message: "Ravi Patel from Spice Route Kitchens filled in the contact form.", read: false, href: "/leads", createdAt: "2026-12-07T08:15:00.000Z", updatedAt: "2026-12-07T08:15:00.000Z" },
  { id: "ntf_002", type: "ai", title: "Follow-up suggested", message: "Emily Carter hasn't replied in 3 days. A draft follow-up is ready.", read: false, href: "/follow-ups", createdAt: "2026-12-08T09:00:00.000Z", updatedAt: "2026-12-08T09:00:00.000Z" },
  { id: "ntf_003", type: "task", title: "Task due today", message: "Follow up with Hannah on the Weber Law proposal.", read: false, href: "/tasks", createdAt: "2026-12-08T07:00:00.000Z", updatedAt: "2026-12-08T07:00:00.000Z" },
  { id: "ntf_004", type: "payment", title: "Invoice overdue", message: "INV-2026-029 for Atlas Coworking is overdue.", read: true, href: "/invoices", createdAt: "2026-12-01T09:00:00.000Z", updatedAt: "2026-12-01T09:00:00.000Z" },
  { id: "ntf_005", type: "system", title: "Mock data mode", message: "You are using local demo data. Changes stay in this browser.", read: true, createdAt: "2026-11-30T09:00:00.000Z", updatedAt: "2026-11-30T09:00:00.000Z" },
];

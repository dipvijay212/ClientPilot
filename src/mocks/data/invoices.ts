import type { Invoice } from "@/types";
import { generated } from "./generated";

export const mockInvoices: Invoice[] = [
  { id: "inv_001", number: "INV-2026-031", clientId: "cli_001", projectId: "prj_001", status: "paid", currency: "USD", lineItems: [{ id: "li_001", description: "Storefront milestone 1", quantity: 1, unitPrice: 3200 }], taxRate: 0, issueDate: "2026-10-15T00:00:00.000Z", dueDate: "2026-10-29T00:00:00.000Z", paidAt: "2026-10-27T00:00:00.000Z", createdAt: "2026-10-15T10:00:00.000Z", updatedAt: "2026-10-27T10:00:00.000Z" },
  { id: "inv_002", number: "INV-2026-034", clientId: "cli_002", projectId: "prj_002", status: "sent", currency: "USD", lineItems: [{ id: "li_002", description: "Booking system development", quantity: 40, unitPrice: 65 }], taxRate: 0, issueDate: "2026-11-30T00:00:00.000Z", dueDate: "2026-12-14T00:00:00.000Z", createdAt: "2026-11-30T10:00:00.000Z", updatedAt: "2026-11-30T10:00:00.000Z" },
  { id: "inv_003", number: "INV-2026-029", clientId: "cli_003", projectId: "prj_003", status: "overdue", currency: "USD", lineItems: [{ id: "li_003", description: "Landing page — final payment", quantity: 1, unitPrice: 900 }], taxRate: 0, issueDate: "2026-05-02T00:00:00.000Z", dueDate: "2026-05-16T00:00:00.000Z", createdAt: "2026-05-02T10:00:00.000Z", updatedAt: "2026-05-17T10:00:00.000Z" },
  ...generated.invoices,
];

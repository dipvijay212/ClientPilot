import { mockInvoices } from "@/mocks";
import { createRepository } from "@/services";
import type { Invoice } from "@/types";

export const invoicesService = createRepository<Invoice>({ resource: "invoices", idPrefix: "inv", seed: mockInvoices });

export interface InvoiceTotals {
  subtotal: number;
  tax: number;
  total: number;
}

export function calculateInvoiceTotals(invoice: Pick<Invoice, "lineItems" | "taxRate">): InvoiceTotals {
  const subtotal = invoice.lineItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const tax = (subtotal * invoice.taxRate) / 100;
  return { subtotal, tax, total: subtotal + tax };
}

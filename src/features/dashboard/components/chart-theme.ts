/** Shared Recharts styling: recessive hairline grid/axes, text tokens for labels. */
export const axisTick = { fill: "var(--color-muted-foreground)", fontSize: 12 } as const;
export const gridStroke = "var(--color-border)";
export const seriesColor = "var(--color-primary)";
export const surfaceColor = "var(--color-card)";

export const compactNumber = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
export const compactCurrency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 });
export const fullCurrency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

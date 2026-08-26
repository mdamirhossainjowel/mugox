export interface GstResult {
  base: number;
  tax: number;
  total: number;
}

export function calculateGst(amount: number, taxPct: number, mode: "add" | "remove"): GstResult | null {
  if (isNaN(amount) || isNaN(taxPct) || amount <= 0) return null;

  if (mode === "add") {
    const tax = (amount * taxPct) / 100;
    return { base: amount, tax, total: amount + tax };
  }

  const base = amount / (1 + taxPct / 100);
  return { base, tax: amount - base, total: amount };
}

export interface DiscountResult {
  saved: number;
  finalPrice: number;
}

export function calculateDiscount(price: number, discountPct: number): DiscountResult | null {
  if (isNaN(price) || isNaN(discountPct) || price <= 0 || discountPct < 0) return null;
  const saved = (price * discountPct) / 100;
  return { saved, finalPrice: price - saved };
}

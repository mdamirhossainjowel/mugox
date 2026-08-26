export interface LoanResult {
  emi: number;
  totalInterest: number;
  totalPayment: number;
}

export function calculateEmi(principal: number, annualRatePct: number, years: number): LoanResult | null {
  if (isNaN(principal) || isNaN(annualRatePct) || isNaN(years) || principal <= 0 || annualRatePct <= 0 || years <= 0) {
    return null;
  }
  const r = annualRatePct / 12 / 100;
  const n = years * 12;
  const emi = (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const totalPayment = emi * n;
  return { emi, totalInterest: totalPayment - principal, totalPayment };
}

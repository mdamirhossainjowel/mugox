export interface SalaryBreakdown {
  yearly: number;
  weekly: number;
  daily: number;
  hourly: number;
}

export function breakdownSalary(monthly: number): SalaryBreakdown | null {
  if (isNaN(monthly) || monthly <= 0) return null;
  const yearly = monthly * 12;
  return {
    yearly,
    weekly: yearly / 52,
    daily: yearly / 260,
    hourly: yearly / (260 * 8),
  };
}

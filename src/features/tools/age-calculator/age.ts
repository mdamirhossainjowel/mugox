export interface AgeResult {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  totalWeeks: number;
  totalMonths: number;
}

export function calcAge(dob: Date, at: Date): AgeResult {
  let years = at.getFullYear() - dob.getFullYear();
  let months = at.getMonth() - dob.getMonth();
  let days = at.getDate() - dob.getDate();
  if (days < 0) {
    months--;
    const daysInPrevMonth = new Date(at.getFullYear(), at.getMonth(), 0);
    days += daysInPrevMonth.getDate();
  }
  if (months < 0) {
    years--;
    months += 12;
  }
  const totalDays = Math.floor((at.getTime() - dob.getTime()) / 86400000);
  const totalWeeks = Math.floor(totalDays / 7);
  const totalMonths = years * 12 + months;
  return { years, months, days, totalDays, totalWeeks, totalMonths };
}

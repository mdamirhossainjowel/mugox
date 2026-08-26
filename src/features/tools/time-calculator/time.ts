export function minutesBetween(start: string, end: string): number {
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  const startMinutes = sh * 60 + sm;
  let endMinutes = eh * 60 + em;
  if (endMinutes < startMinutes) endMinutes += 24 * 60;
  return endMinutes - startMinutes;
}

export function formatMinutes(total: number): { days: number; hours: number; minutes: number } {
  const days = Math.floor(total / 1440);
  total %= 1440;
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return { days, hours, minutes };
}

export function addTime(time: string, hours: number, minutes: number): { hour: number; minute: number } {
  const [h, m] = time.split(":").map(Number);
  let total = h * 60 + m + hours * 60 + minutes;
  total = ((total % 1440) + 1440) % 1440;
  return { hour: Math.floor(total / 60), minute: total % 60 };
}

export function convertHours(totalHours: number): { days: number; hours: number } {
  return { days: Math.floor(totalHours / 24), hours: totalHours % 24 };
}

export const pad = (n: number) => String(n).padStart(2, "0");

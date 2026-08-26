export function percentOf(x: number, y: number): number {
  return (x * y) / 100;
}

export function whatPercent(part: number, total: number): number {
  return total === 0 ? 0 : (part / total) * 100;
}

export function percentChange(a: number, b: number): number {
  return a === 0 ? 0 : ((b - a) / a) * 100;
}

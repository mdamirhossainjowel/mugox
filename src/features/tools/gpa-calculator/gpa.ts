export const GRADE_POINTS: Record<string, number> = {
  A: 4,
  "A-": 3.7,
  "B+": 3.3,
  B: 3,
  "B-": 2.7,
  "C+": 2.3,
  C: 2,
  "C-": 1.7,
  D: 1,
  F: 0,
};

export const GRADE_KEYS = Object.keys(GRADE_POINTS);

export interface GpaCourse {
  grade: string;
  credit: number;
}

export function calculateGpa(courses: GpaCourse[]): number {
  let totalPoints = 0;
  let totalCredits = 0;
  for (const c of courses) {
    totalPoints += (GRADE_POINTS[c.grade] ?? 0) * Number(c.credit);
    totalCredits += Number(c.credit);
  }
  return totalCredits === 0 ? 0 : totalPoints / totalCredits;
}

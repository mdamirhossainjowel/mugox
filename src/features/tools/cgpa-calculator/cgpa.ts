export type GradingSystem = "germany" | "usa" | "bangladesh" | "india" | "uk" | "canada" | "australia" | "custom";

export const GRADING_SYSTEMS: GradingSystem[] = ["germany", "usa", "bangladesh", "india", "uk", "canada", "australia", "custom"];

export const SCALE: Record<Exclude<GradingSystem, "custom">, { min: number; max: number }> = {
  germany: { min: 1, max: 5 },
  usa: { min: 0, max: 4 },
  bangladesh: { min: 0, max: 4 },
  india: { min: 0, max: 10 },
  uk: { min: 0, max: 100 },
  canada: { min: 0, max: 4.33 },
  australia: { min: 0, max: 7 },
};

export interface CgpaSubject {
  id: number;
  grade: number;
  credit: number;
}

export interface CgpaSemester {
  id: number;
  subjects: CgpaSubject[];
}

let idCounter = 0;
export function createSubject(): CgpaSubject {
  idCounter += 1;
  return { id: idCounter, grade: 0, credit: 3 };
}
export function createSemester(): CgpaSemester {
  idCounter += 1;
  return { id: idCounter, subjects: [createSubject()] };
}

export function calculateCgpa(semesters: CgpaSemester[]): { cgpa: number; totalCredits: number } {
  let totalCredits = 0;
  let weightedTotal = 0;
  for (const semester of semesters) {
    for (const subject of semester.subjects) {
      totalCredits += subject.credit;
      weightedTotal += subject.grade * subject.credit;
    }
  }
  return { cgpa: totalCredits === 0 ? 0 : weightedTotal / totalCredits, totalCredits };
}

export type BmiUnit = "metric" | "imperial";
export type BmiCategory = "underweight" | "normal" | "overweight" | "obese";

export function calculateBmi(unit: BmiUnit, weight: number, height: number): number {
  const raw = unit === "metric" ? weight / ((height / 100) * (height / 100)) : (703 * weight) / (height * height);
  return Math.round(raw * 10) / 10;
}

export function bmiCategory(bmi: number): BmiCategory {
  if (bmi < 18.5) return "underweight";
  if (bmi < 25) return "normal";
  if (bmi < 30) return "overweight";
  return "obese";
}

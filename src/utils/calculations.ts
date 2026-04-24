import { DailyFoodEntry, MacroGoals } from "@/types";

export const PROTEIN_CAL_PER_G = 4;
export const CARB_CAL_PER_G = 4;
export const FAT_CAL_PER_G = 9;

export const PROTEIN_G_PER_PORTION = 11;
export const CARBS_G_PER_PORTION = 30;
export const FAT_G_PER_PORTION = 15;

export function macrosToCalories(protein: number, fat: number, carbs: number): number {
  return protein * PROTEIN_CAL_PER_G + fat * FAT_CAL_PER_G + carbs * CARB_CAL_PER_G;
}

export function caloriesToMacros(
  totalCalories: number,
  proteinPct: number,
  fatPct: number,
  carbsPct: number
): MacroGoals {
  const proteinCals = totalCalories * (proteinPct / 100);
  const fatCals = totalCalories * (fatPct / 100);
  const carbsCals = totalCalories * (carbsPct / 100);
  return {
    calories: totalCalories,
    protein: Math.round(proteinCals / PROTEIN_CAL_PER_G),
    fat: Math.round(fatCals / FAT_CAL_PER_G),
    carbs: Math.round(carbsCals / CARB_CAL_PER_G),
  };
}

export function calculateConsumed(entries: DailyFoodEntry[]): MacroGoals {
  return entries.reduce(
    (acc, entry) => {
      const q = entry.quantity;
      return {
        calories: acc.calories + entry.foodItem.caloriesPerPortion * q,
        protein: acc.protein + entry.foodItem.protein * q,
        fat: acc.fat + entry.foodItem.fat * q,
        carbs: acc.carbs + entry.foodItem.carbs * q,
      };
    },
    { calories: 0, protein: 0, fat: 0, carbs: 0 }
  );
}

export function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

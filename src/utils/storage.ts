import { DailyData, MacroGoals, DailyFoodEntry } from "@/types";

const GOALS_KEY = "nutri_goals";
const DATA_KEY = "nutri_daily";

function todayKey(): string {
  return new Date().toISOString().split("T")[0];
}

export function saveGoals(goals: MacroGoals): void {
  localStorage.setItem(GOALS_KEY, JSON.stringify(goals));
}

export function loadGoals(): MacroGoals | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(GOALS_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function saveDailyEntries(entries: DailyFoodEntry[], date?: string): void {
  const key = date ?? todayKey();
  const all = loadAllDaily();
  all[key] = entries;
  localStorage.setItem(DATA_KEY, JSON.stringify(all));
}

export function loadDailyEntries(date?: string): DailyFoodEntry[] {
  if (typeof window === "undefined") return [];
  const key = date ?? todayKey();
  const all = loadAllDaily();
  return all[key] ?? [];
}

function loadAllDaily(): Record<string, DailyFoodEntry[]> {
  if (typeof window === "undefined") return {};
  const raw = localStorage.getItem(DATA_KEY);
  return raw ? JSON.parse(raw) : {};
}

export function getTodayKey(): string {
  return todayKey();
}

export interface FoodItem {
  id: string;
  name: string;
  caloriesPerPortion: number;
  protein: number;
  fat: number;
  carbs: number;
  portionUnit: string;
  category?: string;
}

export interface DailyFoodEntry {
  id: string;
  foodItem: FoodItem;
  quantity: number;
}

export interface MacroGoals {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

export interface GoalMode {
  type: "calories" | "macros";
}

export interface DailyData {
  date: string;
  entries: DailyFoodEntry[];
  goals: MacroGoals;
}

"use client";

import { useState, useEffect, useCallback } from "react";
import { DailyFoodEntry, FoodItem, MacroGoals } from "@/types";
import { saveGoals, loadGoals, saveDailyEntries, loadDailyEntries } from "@/utils/storage";
import { macrosToCalories } from "@/utils/calculations";

const DEFAULT_GOALS: MacroGoals = {
  calories: 2000,
  protein: 150,
  fat: 67,
  carbs: 200,
};

export function useDailyTracker() {
  const [goals, setGoals] = useState<MacroGoals>(DEFAULT_GOALS);
  const [entries, setEntries] = useState<DailyFoodEntry[]>([]);
  const [goalsReady, setGoalsReady] = useState(false);

  // Hydrate from localStorage on client
  useEffect(() => {
    const savedGoals = loadGoals();
    if (savedGoals) setGoals(savedGoals);
    const savedEntries = loadDailyEntries();
    if (savedEntries.length > 0) setEntries(savedEntries);
    setGoalsReady(true);
  }, []);

  const updateGoals = useCallback((newGoals: MacroGoals) => {
    // Recalculate calories from macros to keep in sync
    const calories = macrosToCalories(newGoals.protein, newGoals.fat, newGoals.carbs);
    const final = { ...newGoals, calories };
    setGoals(final);
    saveGoals(final);
  }, []);

  const addFood = useCallback((food: FoodItem, quantity = 1) => {
    setEntries((prev) => {
      const entry: DailyFoodEntry = {
        id: `entry-${Date.now()}-${food.id}`,
        foodItem: food,
        quantity,
      };
      const next = [...prev, entry];
      saveDailyEntries(next);
      return next;
    });
  }, []);

  const updateQuantity = useCallback((entryId: string, quantity: number) => {
    setEntries((prev) => {
      const next = prev.map((e) => (e.id === entryId ? { ...e, quantity } : e));
      saveDailyEntries(next);
      return next;
    });
  }, []);

  const removeEntry = useCallback((entryId: string) => {
    setEntries((prev) => {
      const next = prev.filter((e) => e.id !== entryId);
      saveDailyEntries(next);
      return next;
    });
  }, []);

  const clearDay = useCallback(() => {
    setEntries([]);
    saveDailyEntries([]);
  }, []);

  return {
    goals,
    entries,
    goalsReady,
    updateGoals,
    addFood,
    updateQuantity,
    removeEntry,
    clearDay,
  };
}

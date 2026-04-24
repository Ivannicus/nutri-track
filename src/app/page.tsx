"use client";

import { useState } from "react";
import { DndContext, DragEndEvent, PointerSensor, TouchSensor, useSensor, useSensors } from "@dnd-kit/core";
import { useGoogleSheets } from "@/hooks/useGoogleSheets";
import { useDailyTracker } from "@/hooks/useDailyTracker";
import FoodList from "@/components/FoodList";
import DailyTracker from "@/components/DailyTracker";
import GoalSetup from "@/components/GoalSetup";
import AddFoodModal from "@/components/AddFoodModal";
import { FoodItem } from "@/types";

export default function Home() {
  const { foods, loading, error } = useGoogleSheets();
  const { goals, entries, goalsReady, updateGoals, addFood, updateQuantity, removeEntry, clearDay } =
    useDailyTracker();
  const [showGoalSetup, setShowGoalSetup] = useState(false);
  const [showAddFood, setShowAddFood] = useState(false);
  const [localFoods, setLocalFoods] = useState<FoodItem[]>([]);
  const [macroMode, setMacroMode] = useState<"grams" | "portions">("grams");

  const allFoods = [...foods, ...localFoods];

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 8 } })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { over, active } = event;
    if (over?.id === "daily-drop-zone") {
      const food = active.data.current?.food as FoodItem | undefined;
      if (food) addFood(food);
    }
  }

  if (!goalsReady) return null;

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-40">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🥦</span>
              <span className="font-bold text-gray-800 text-lg">NutriTrack</span>
            </div>
            <button
              onClick={() => setShowGoalSetup(true)}
              className="text-sm px-4 py-2 rounded-xl bg-emerald-500 text-white hover:bg-emerald-600 transition-colors font-medium"
            >
              Editar Metas
            </button>
          </div>
        </header>

        {/* Main layout */}
        <main className="max-w-6xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: food list */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col" style={{ minHeight: "calc(100vh - 120px)" }}>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-gray-800">Alimentos</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setMacroMode((m) => (m === "grams" ? "portions" : "grams"))}
                  className="text-xs px-2.5 py-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors"
                  title={macroMode === "grams" ? "Cambiar a porciones" : "Cambiar a gramos"}
                >
                  {macroMode === "grams" ? "g → por" : "por → g"}
                </button>
                <button
                  onClick={() => setShowAddFood(true)}
                  className="text-xs px-2.5 py-1.5 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 transition-colors font-medium"
                >
                  + Nuevo
                </button>
              </div>
            </div>
            <FoodList
              foods={allFoods}
              loading={loading}
              error={error}
              onAdd={(food) => addFood(food)}
              macroMode={macroMode}
            />
          </div>

          {/* Right: daily tracker */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col" style={{ minHeight: "calc(100vh - 120px)" }}>
            <DailyTracker
              entries={entries}
              goals={goals}
              onUpdateQuantity={updateQuantity}
              onRemove={removeEntry}
              onClearDay={clearDay}
              onEditGoals={() => setShowGoalSetup(true)}
              macroMode={macroMode}
            />
          </div>
        </main>
      </div>

      {showGoalSetup && (
        <GoalSetup
          current={goals}
          onSave={updateGoals}
          onClose={() => setShowGoalSetup(false)}
        />
      )}

      {showAddFood && (
        <AddFoodModal
          foods={allFoods}
          onSave={(food) => setLocalFoods((prev) => [...prev, food])}
          onClose={() => setShowAddFood(false)}
        />
      )}
    </DndContext>
  );
}

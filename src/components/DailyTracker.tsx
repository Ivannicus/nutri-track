"use client";

import { useState, useEffect } from "react";
import { useDroppable } from "@dnd-kit/core";
import { DailyFoodEntry, MacroGoals } from "@/types";
import { calculateConsumed, round1, PROTEIN_G_PER_PORTION, CARBS_G_PER_PORTION, FAT_G_PER_PORTION } from "@/utils/calculations";
import MacroBar from "./MacroBar";

interface Props {
  entries: DailyFoodEntry[];
  goals: MacroGoals;
  onUpdateQuantity: (id: string, qty: number) => void;
  onRemove: (id: string) => void;
  onClearDay: () => void;
  onEditGoals: () => void;
  macroMode: "grams" | "portions";
}

export default function DailyTracker({
  entries,
  goals,
  onUpdateQuantity,
  onRemove,
  onClearDay,
  onEditGoals,
  macroMode,
}: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: "daily-drop-zone" });
  const consumed = calculateConsumed(entries);
  const calPct = goals.calories > 0 ? Math.min((consumed.calories / goals.calories) * 100, 100) : 0;
  const calOver = consumed.calories > goals.calories;

  const today = new Date().toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-800 capitalize">{today}</h2>
          <p className="text-xs text-gray-400">Seguimiento del día</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onEditGoals}
            className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors"
          >
            Metas
          </button>
          {entries.length > 0 && (
            <button
              onClick={onClearDay}
              className="text-xs px-3 py-1.5 rounded-lg border border-red-100 text-red-400 hover:bg-red-50 transition-colors"
            >
              Limpiar
            </button>
          )}
        </div>
      </div>

      {/* Calorie ring summary */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 space-y-3">
        <div className="flex items-center gap-4">
          {/* Circle */}
          <div className="relative w-20 h-20 flex-shrink-0">
            <svg viewBox="0 0 36 36" className="w-20 h-20 -rotate-90">
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="#f3f4f6" strokeWidth="3" />
              <circle
                cx="18"
                cy="18"
                r="15.9"
                fill="none"
                stroke={calOver ? "#ef4444" : "#10b981"}
                strokeWidth="3"
                strokeDasharray={`${calPct} ${100 - calPct}`}
                strokeLinecap="round"
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className={`text-lg font-bold ${calOver ? "text-red-500" : "text-emerald-600"}`}>
                {Math.round(calPct)}%
              </span>
            </div>
          </div>
          <div className="flex-1 space-y-0.5">
            <p className="text-2xl font-bold text-gray-800">
              {Math.round(consumed.calories)}{" "}
              <span className="text-sm font-normal text-gray-400">kcal</span>
            </p>
            <p className="text-sm text-gray-500">
              de {goals.calories} kcal meta
            </p>
            {calOver ? (
              <p className="text-xs text-red-500 font-medium">
                +{Math.round(consumed.calories - goals.calories)} kcal sobre la meta
              </p>
            ) : (
              <p className="text-xs text-emerald-600 font-medium">
                {Math.round(goals.calories - consumed.calories)} kcal restantes
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 pt-1">
          {macroMode === "portions" ? (
            <>
              <MacroBar label="Proteína" consumed={round1(consumed.protein / PROTEIN_G_PER_PORTION)} goal={round1(goals.protein / PROTEIN_G_PER_PORTION)} color="bg-blue-400" unit="por" />
              <MacroBar label="Grasa" consumed={round1(consumed.fat / FAT_G_PER_PORTION)} goal={round1(goals.fat / FAT_G_PER_PORTION)} color="bg-yellow-400" unit="por" />
              <MacroBar label="Carbos" consumed={round1(consumed.carbs / CARBS_G_PER_PORTION)} goal={round1(goals.carbs / CARBS_G_PER_PORTION)} color="bg-orange-400" unit="por" />
            </>
          ) : (
            <>
              <MacroBar label="Proteína" consumed={consumed.protein} goal={goals.protein} color="bg-blue-400" />
              <MacroBar label="Grasa" consumed={consumed.fat} goal={goals.fat} color="bg-yellow-400" />
              <MacroBar label="Carbos" consumed={consumed.carbs} goal={goals.carbs} color="bg-orange-400" />
            </>
          )}
        </div>
      </div>

      {/* Drop zone + entries */}
      <div
        ref={setNodeRef}
        className={`flex-1 rounded-2xl border-2 border-dashed transition-colors min-h-[120px] ${
          isOver ? "border-emerald-400 bg-emerald-50" : "border-gray-200 bg-gray-50/50"
        }`}
      >
        {entries.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-2 py-10">
            <span className="text-3xl">🥗</span>
            <p className="text-sm">Arrastra alimentos aquí o usa el botón +</p>
          </div>
        ) : (
          <div className="p-3 space-y-2 overflow-y-auto max-h-96">
            {entries.map((entry) => (
              <EntryRow
                key={entry.id}
                entry={entry}
                onUpdateQuantity={onUpdateQuantity}
                onRemove={onRemove}
                macroMode={macroMode}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function EntryRow({
  entry,
  onUpdateQuantity,
  onRemove,
  macroMode,
}: {
  entry: DailyFoodEntry;
  onUpdateQuantity: (id: string, qty: number) => void;
  onRemove: (id: string) => void;
  macroMode: "grams" | "portions";
}) {
  const { foodItem: f, quantity: qty } = entry;
  const [inputVal, setInputVal] = useState(String(qty));

  useEffect(() => {
    setInputVal(String(qty));
  }, [qty]);

  const totalCals = round1(f.caloriesPerPortion * qty);
  const totalP = round1(f.protein * qty);
  const totalFat = round1(f.fat * qty);
  const totalC = round1(f.carbs * qty);

  const macroText =
    macroMode === "portions"
      ? `P${round1(totalP / PROTEIN_G_PER_PORTION)}por G${round1(totalFat / FAT_G_PER_PORTION)}por C${round1(totalC / CARBS_G_PER_PORTION)}por`
      : `P${totalP}g G${totalFat}g C${totalC}g`;

  return (
    <div className="bg-white rounded-xl px-3 py-2.5 shadow-sm border border-gray-100 flex items-center gap-2">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-800 truncate">{f.name}</p>
        <p className="text-xs text-gray-400">
          {totalCals} kcal · {macroText}
        </p>
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <input
          type="number"
          min="0.1"
          step="0.1"
          value={inputVal}
          onChange={(e) => {
            setInputVal(e.target.value);
            const v = parseFloat(e.target.value);
            if (!isNaN(v) && v > 0) onUpdateQuantity(entry.id, v);
          }}
          onBlur={() => {
            const v = parseFloat(inputVal);
            if (isNaN(v) || v <= 0) setInputVal(String(qty));
          }}
          className="w-16 border border-gray-200 rounded-lg px-2 py-1 text-sm text-center focus:outline-none focus:ring-2 focus:ring-emerald-400"
        />
        <span className="text-xs text-gray-400 whitespace-nowrap">{f.portionUnit}</span>
        <button
          onClick={() => onRemove(entry.id)}
          className="w-6 h-6 rounded-full flex items-center justify-center text-gray-300 hover:text-red-400 hover:bg-red-50 transition-colors ml-1"
          aria-label="Eliminar"
        >
          ×
        </button>
      </div>
    </div>
  );
}

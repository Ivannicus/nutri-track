"use client";

import { useState } from "react";
import { MacroGoals } from "@/types";
import { caloriesToMacros, macrosToCalories, round1 } from "@/utils/calculations";

interface Props {
  current: MacroGoals;
  onSave: (goals: MacroGoals) => void;
  onClose: () => void;
}

export default function GoalSetup({ current, onSave, onClose }: Props) {
  const [mode, setMode] = useState<"calories" | "macros">("macros");

  // Macros mode
  const [protein, setProtein] = useState(String(current.protein));
  const [fat, setFat] = useState(String(current.fat));
  const [carbs, setCarbs] = useState(String(current.carbs));

  // Calories + % mode
  const [totalCals, setTotalCals] = useState(String(current.calories));
  const [proteinPct, setProteinPct] = useState("30");
  const [fatPct, setFatPct] = useState("30");
  const [carbsPct, setCarbsPct] = useState("40");

  const pctSum = parseFloat(proteinPct || "0") + parseFloat(fatPct || "0") + parseFloat(carbsPct || "0");

  const preview: MacroGoals =
    mode === "macros"
      ? {
          protein: parseFloat(protein) || 0,
          fat: parseFloat(fat) || 0,
          carbs: parseFloat(carbs) || 0,
          calories: macrosToCalories(
            parseFloat(protein) || 0,
            parseFloat(fat) || 0,
            parseFloat(carbs) || 0
          ),
        }
      : caloriesToMacros(
          parseFloat(totalCals) || 0,
          parseFloat(proteinPct) || 0,
          parseFloat(fatPct) || 0,
          parseFloat(carbsPct) || 0
        );

  function handleSave() {
    if (mode === "calories" && Math.abs(pctSum - 100) > 0.5) return;
    onSave(preview);
    onClose();
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-5">
        <h2 className="text-xl font-bold text-gray-800">Configurar Metas</h2>

        {/* Mode toggle */}
        <div className="flex gap-2 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setMode("macros")}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
              mode === "macros" ? "bg-white shadow text-emerald-600" : "text-gray-500"
            }`}
          >
            Por Macros
          </button>
          <button
            onClick={() => setMode("calories")}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
              mode === "calories" ? "bg-white shadow text-emerald-600" : "text-gray-500"
            }`}
          >
            Por Calorías
          </button>
        </div>

        {mode === "macros" ? (
          <div className="space-y-3">
            <NumField label="Proteína (g)" value={protein} onChange={setProtein} />
            <NumField label="Grasa (g)" value={fat} onChange={setFat} />
            <NumField label="Carbohidratos (g)" value={carbs} onChange={setCarbs} />
          </div>
        ) : (
          <div className="space-y-3">
            <NumField label="Calorías totales" value={totalCals} onChange={setTotalCals} />
            <div className="grid grid-cols-3 gap-2">
              <PctField label="Proteína %" value={proteinPct} onChange={setProteinPct} />
              <PctField label="Grasa %" value={fatPct} onChange={setFatPct} />
              <PctField label="Carbs %" value={carbsPct} onChange={setCarbsPct} />
            </div>
            {Math.abs(pctSum - 100) > 0.5 && (
              <p className="text-red-500 text-xs">Los porcentajes deben sumar 100% (actual: {round1(pctSum)}%)</p>
            )}
          </div>
        )}

        {/* Preview */}
        <div className="bg-emerald-50 rounded-xl p-4 grid grid-cols-2 gap-2 text-sm">
          <PreviewRow label="Calorías" value={round1(preview.calories)} unit="kcal" />
          <PreviewRow label="Proteína" value={round1(preview.protein)} unit="g" />
          <PreviewRow label="Grasa" value={round1(preview.fat)} unit="g" />
          <PreviewRow label="Carbohidratos" value={round1(preview.carbs)} unit="g" />
        </div>

        <div className="flex gap-3 pt-1">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={mode === "calories" && Math.abs(pctSum - 100) > 0.5}
            className="flex-1 py-2.5 rounded-xl bg-emerald-500 text-white text-sm font-medium hover:bg-emerald-600 transition-colors disabled:opacity-40"
          >
            Guardar Metas
          </button>
        </div>
      </div>
    </div>
  );
}

function NumField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
      <input
        type="number"
        min="0"
        step="0.1"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
      />
    </div>
  );
}

function PctField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
      <input
        type="number"
        min="0"
        max="100"
        step="1"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
      />
    </div>
  );
}

function PreviewRow({ label, value, unit }: { label: string; value: number; unit: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-gray-500">{label}</span>
      <span className="font-semibold text-gray-700">
        {value} <span className="font-normal text-gray-400">{unit}</span>
      </span>
    </div>
  );
}

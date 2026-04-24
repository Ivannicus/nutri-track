"use client";

import { useState } from "react";
import { FoodItem } from "@/types";
import { macrosToCalories } from "@/utils/calculations";

interface Props {
  foods: FoodItem[];
  onSave: (food: FoodItem) => void;
  onClose: () => void;
}

export default function AddFoodModal({ foods, onSave, onClose }: Props) {
  const categories = Array.from(
    new Set(foods.map((f) => f.category || "Sin categoría").filter(Boolean))
  ).sort((a, b) => {
    if (a === "Sin categoría") return 1;
    if (b === "Sin categoría") return -1;
    return a.localeCompare(b, "es");
  });

  const [name, setName] = useState("");
  const [selectedCat, setSelectedCat] = useState(categories[0] || "");
  const [isCustomCat, setIsCustomCat] = useState(false);
  const [customCat, setCustomCat] = useState("");
  const [portionType, setPortionType] = useState<"portion" | "100g">("portion");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");

  const p = parseFloat(protein) || 0;
  const c = parseFloat(carbs) || 0;
  const f = parseFloat(fat) || 0;
  const calories = macrosToCalories(p, f, c);
  const finalCategory = isCustomCat ? customCat.trim() : selectedCat;

  function handleCatChange(val: string) {
    if (val === "__custom__") {
      setIsCustomCat(true);
    } else {
      setIsCustomCat(false);
      setSelectedCat(val);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const food: FoodItem = {
      id: `custom-${Date.now()}`,
      name: name.trim(),
      category: finalCategory || "Sin categoría",
      caloriesPerPortion: calories,
      protein: p,
      fat: f,
      carbs: c,
      portionUnit: portionType === "100g" ? "100g" : "porción",
    };
    onSave(food);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-gray-800">Nuevo alimento</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors text-xl leading-none"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Nombre</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="Ej: Pechuga de pollo"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Categoría</label>
            <select
              value={isCustomCat ? "__custom__" : selectedCat}
              onChange={(e) => handleCatChange(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
              <option value="__custom__">Otra...</option>
            </select>
            {isCustomCat && (
              <input
                type="text"
                value={customCat}
                onChange={(e) => setCustomCat(e.target.value)}
                placeholder="Nueva categoría"
                className="mt-2 w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            )}
          </div>

          {/* Portion type */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Unidad de medida</label>
            <div className="flex rounded-xl border border-gray-200 overflow-hidden">
              <button
                type="button"
                onClick={() => setPortionType("portion")}
                className={`flex-1 py-2 text-sm font-medium transition-colors ${
                  portionType === "portion" ? "bg-emerald-500 text-white" : "text-gray-500 hover:bg-gray-50"
                }`}
              >
                Por porción
              </button>
              <button
                type="button"
                onClick={() => setPortionType("100g")}
                className={`flex-1 py-2 text-sm font-medium transition-colors ${
                  portionType === "100g" ? "bg-emerald-500 text-white" : "text-gray-500 hover:bg-gray-50"
                }`}
              >
                Por 100 g
              </button>
            </div>
          </div>

          {/* Macros */}
          <div className="grid grid-cols-3 gap-3">
            {(
              [
                { label: "Proteína (g)", value: protein, set: setProtein },
                { label: "Carbos (g)", value: carbs, set: setCarbs },
                { label: "Grasas (g)", value: fat, set: setFat },
              ] as const
            ).map(({ label, value, set }) => (
              <div key={label}>
                <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={value}
                  onChange={(e) => set(e.target.value)}
                  placeholder="0"
                  className="w-full border border-gray-200 rounded-xl px-2 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>
            ))}
          </div>

          {/* Calories preview */}
          <div className="bg-emerald-50 rounded-xl p-3 text-center">
            <span className="text-sm text-gray-600">Calorías calculadas: </span>
            <span className="text-lg font-bold text-emerald-600">{Math.round(calories)} kcal</span>
            <span className="text-xs text-gray-400 ml-1">
              / {portionType === "100g" ? "100 g" : "porción"}
            </span>
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-500 hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-emerald-500 text-white text-sm font-medium hover:bg-emerald-600 transition-colors"
            >
              Agregar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

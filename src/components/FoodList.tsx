"use client";

import { useState } from "react";
import { useDraggable } from "@dnd-kit/core";
import { FoodItem } from "@/types";
import { round1, PROTEIN_G_PER_PORTION, CARBS_G_PER_PORTION, FAT_G_PER_PORTION } from "@/utils/calculations";

interface Props {
  foods: FoodItem[];
  loading: boolean;
  error: string | null;
  onAdd: (food: FoodItem) => void;
  macroMode: "grams" | "portions";
}

function macroLabel(p: number, fat: number, c: number, mode: "grams" | "portions") {
  if (mode === "portions") {
    return `P${round1(p / PROTEIN_G_PER_PORTION)}por G${round1(fat / FAT_G_PER_PORTION)}por C${round1(c / CARBS_G_PER_PORTION)}por`;
  }
  return `P${round1(p)}g G${round1(fat)}g C${round1(c)}g`;
}

function DraggableFood({
  food,
  onAdd,
  macroMode,
}: {
  food: FoodItem;
  onAdd: (f: FoodItem) => void;
  macroMode: "grams" | "portions";
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: food.id,
    data: { food },
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`group flex items-center justify-between px-3 py-2.5 rounded-xl border border-gray-100 bg-white hover:border-emerald-200 hover:shadow-sm cursor-grab active:cursor-grabbing transition-all ${
        isDragging ? "opacity-40 shadow-lg scale-95" : ""
      }`}
    >
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-gray-800 truncate">{food.name}</p>
        <p className="text-xs text-gray-400">
          {round1(food.caloriesPerPortion)} kcal · {macroLabel(food.protein, food.fat, food.carbs, macroMode)}
        </p>
      </div>
      <button
        onPointerDown={(e) => e.stopPropagation()}
        onClick={() => onAdd(food)}
        className="ml-2 flex-shrink-0 w-7 h-7 rounded-full bg-emerald-50 hover:bg-emerald-500 text-emerald-500 hover:text-white flex items-center justify-center text-lg font-bold transition-colors"
        aria-label={`Agregar ${food.name}`}
      >
        +
      </button>
    </div>
  );
}

function CategoryGroup({
  name,
  items,
  onAdd,
  macroMode,
}: {
  name: string;
  items: FoodItem[];
  onAdd: (f: FoodItem) => void;
  macroMode: "grams" | "portions";
}) {
  const [open, setOpen] = useState(true);

  return (
    <div>
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
      >
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
          {name}
        </span>
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-gray-300">{items.length}</span>
          <svg
            className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-150 ${open ? "" : "-rotate-90"}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>
      {open && (
        <div className="space-y-1.5 mt-1 mb-1">
          {items.map((food) => (
            <DraggableFood key={food.id} food={food} onAdd={onAdd} macroMode={macroMode} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function FoodList({ foods, loading, error, onAdd, macroMode }: Props) {
  const [search, setSearch] = useState("");

  const filtered = foods.filter((f) =>
    f.name.toLowerCase().includes(search.toLowerCase())
  );

  const isSearching = search.trim() !== "";

  const grouped = filtered.reduce<Record<string, FoodItem[]>>((acc, food) => {
    const cat = food.category || "Sin categoría";
    (acc[cat] ??= []).push(food);
    return acc;
  }, {});

  const categories = Object.keys(grouped).sort((a, b) => {
    if (a === "Sin categoría") return 1;
    if (b === "Sin categoría") return -1;
    return a.localeCompare(b, "es");
  });

  return (
    <div className="flex flex-col h-full">
      <div className="mb-3">
        <input
          type="text"
          placeholder="Buscar alimento..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
        />
      </div>

      {loading && (
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-2 text-gray-400">
            <div className="w-6 h-6 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm">Cargando alimentos...</p>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-100 rounded-xl p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {!loading && !error && (
        <>
          <p className="text-xs text-gray-400 mb-2">
            {filtered.length} alimento{filtered.length !== 1 ? "s" : ""} · arrastra o toca + para agregar
          </p>
          <div className="flex-1 overflow-y-auto pr-1">
            {filtered.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">Sin resultados</p>
            ) : isSearching ? (
              <div className="space-y-1.5">
                {filtered.map((food) => (
                  <DraggableFood key={food.id} food={food} onAdd={onAdd} macroMode={macroMode} />
                ))}
              </div>
            ) : (
              <div className="space-y-1">
                {categories.map((cat) => (
                  <CategoryGroup key={cat} name={cat} items={grouped[cat]} onAdd={onAdd} macroMode={macroMode} />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

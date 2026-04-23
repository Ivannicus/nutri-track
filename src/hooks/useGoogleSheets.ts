import { useState, useEffect } from "react";
import Papa from "papaparse";
import { FoodItem } from "@/types";

// Routed through our own API to avoid CORS and work regardless of sheet sharing mode
const CSV_URL = "/api/foods";

// Normalise a raw CSV row into a FoodItem, handling various column name styles
function parseRow(row: Record<string, string>, index: number): FoodItem | null {
  const get = (...keys: string[]): string => {
    for (const k of keys) {
      const val = row[k] ?? row[k.toLowerCase()] ?? row[k.toUpperCase()];
      if (val !== undefined && val.trim() !== "") return val.trim();
    }
    // fuzzy: find first column whose key includes any of the keys
    for (const k of keys) {
      const match = Object.keys(row).find((col) =>
        col.toLowerCase().includes(k.toLowerCase())
      );
      if (match && row[match]?.trim()) return row[match].trim();
    }
    return "";
  };

  const name = get("Alimento", "Food", "Name", "nombre");
  if (!name) return null;

  const parseNum = (v: string) => parseFloat(v.replace(",", ".")) || 0;

  const calories = parseNum(get("Calorías", "Calorias", "Calories", "kcal", "cal", "energia"));
  const protein = parseNum(get("Proteína", "Proteina", "Protein", "proteínas"));
  const fat = parseNum(get("Grasa", "Grasas", "Fat", "lípidos", "lipidos"));
  const carbs = parseNum(get("Carbohidratos", "Carbs", "Carbohydrates", "hidratos"));
  const unit = get("Unidad", "Porción", "Porcion", "Unit", "portion") || "porción";
  const category = get("Categoría", "Categoria", "Category", "Tipo", "Type", "Grupo", "Group") || undefined;

  return {
    id: `food-${index}-${name.replace(/\s+/g, "-").toLowerCase()}`,
    name,
    caloriesPerPortion: calories,
    protein,
    fat,
    carbs,
    portionUnit: unit,
    category,
  };
}

export function useGoogleSheets() {
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchData() {
      try {
        const res = await fetch(CSV_URL, { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();

        Papa.parse<Record<string, string>>(text, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            const parsed = results.data
              .map((row, i) => parseRow(row, i))
              .filter((f): f is FoodItem => f !== null && f.caloriesPerPortion > 0);
            setFoods(parsed);
            setLoading(false);
          },
          error: (err: Error) => {
            setError("Error al parsear los datos: " + err.message);
            setLoading(false);
          },
        });
      } catch (err: unknown) {
        if ((err as Error).name !== "AbortError") {
          setError("No se pudo cargar la lista de alimentos.");
          setLoading(false);
        }
      }
    }

    fetchData();
    return () => controller.abort();
  }, []);

  return { foods, loading, error };
}

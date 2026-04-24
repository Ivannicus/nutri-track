@AGENTS.md

# NutriTrack — Project Context

Daily calorie and macronutrient tracker. Live at **https://nutri-tracker-pi.vercel.app**
Vercel project: `nutri-tracker` (org: `ivannicus-projects`). Deploy with `vercel --prod`.

## Stack

- Next.js 16.2.4 (App Router, Turbopack) + React 19 + TypeScript 5
- Tailwind CSS 4 (PostCSS plugin, no `tailwind.config.js`)
- `@dnd-kit/core` — drag-and-drop (PointerSensor + TouchSensor)
- `papaparse` — CSV parsing from Google Sheets

## Architecture

```
src/
  app/
    page.tsx              # Root client component — DndContext, layout, onDragEnd
    layout.tsx            # Metadata, fonts
    api/foods/route.ts    # Server-side CORS proxy → Google Sheets CSV
  components/
    FoodList.tsx          # Searchable food list, grouped by category (collapsible)
    DailyTracker.tsx      # Drop zone, calorie ring, macro bars, entry list
    GoalSetup.tsx         # Modal — two modes: % of calories OR direct grams
    MacroBar.tsx          # Reusable progress bar
  hooks/
    useGoogleSheets.ts    # Fetches /api/foods, parses CSV, fuzzy column matching
    useDailyTracker.ts    # Goals + entries state, hydrates from localStorage
  types/index.ts          # FoodItem, DailyFoodEntry, MacroGoals, DailyData
  utils/
    calculations.ts       # macrosToCalories, caloriesToMacros, calculateConsumed
    storage.ts            # localStorage helpers keyed by YYYY-MM-DD date
```

## Key decisions

**Google Sheets integration** — The browser cannot fetch Google Sheets directly (CORS). All CSV fetching goes through `/api/foods`, which fetches server-side and caches 1 hour (`s-maxage=3600`). The sheet must be published via *Archivo → Publicar en la web → CSV*.

Sheet URL (already in `route.ts`):
`https://docs.google.com/spreadsheets/d/e/2PACX-1vTXf_-nQiNbr4gFK_Gd9nOAVEnBmfIZcyFgTbt3FguAYcR3GhtTz1WxaPDB5cqFhmAXbis2luXS3WlR/pub?output=csv`

**Column name normalisation** — `parseRow` in `useGoogleSheets.ts` does fuzzy matching (`col.toLowerCase().includes(key)`) to handle headers like "Calorías (kcal)" or "Proteínas (g)".

**Category column** — `FoodItem.category` is populated from a `Categoría` / `Category` / `Tipo` / `Grupo` column. If absent, foods fall under "Sin categoría".

**Food list UI** — When the search box is empty, foods are grouped by category (collapsible). When searching, results are shown as a flat list.

**Goal modes** — `GoalSetup.tsx` has two tabs: by total calories with macro % split, or by direct macro grams. Both produce a `MacroGoals` object.

**Persistence** — `localStorage`: goals under key `nutri-goals`, daily entries under `nutri-entries-YYYY-MM-DD`.

**Macro-calorie constants** — protein 4 kcal/g, carbs 4 kcal/g, fat 9 kcal/g (in `calculations.ts`).

## Common tasks

- **Add a new food field**: extend `FoodItem` in `types/index.ts`, parse it in `useGoogleSheets.ts:parseRow`, render it where needed.
- **Change cache duration**: `next: { revalidate: N }` in `api/foods/route.ts` + `s-maxage=N` in the response header.
- **Deploy to production**: `vercel --prod` from project root.

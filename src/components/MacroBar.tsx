"use client";

interface Props {
  label: string;
  consumed: number;
  goal: number;
  unit?: string;
  color: string;
}

export default function MacroBar({ label, consumed, goal, unit = "g", color }: Props) {
  const pct = goal > 0 ? Math.min((consumed / goal) * 100, 100) : 0;
  const over = goal > 0 && consumed > goal;
  const remaining = Math.max(goal - consumed, 0);

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="font-medium text-gray-600">{label}</span>
        <span className={over ? "text-red-500 font-semibold" : "text-gray-500"}>
          {Math.round(consumed * 10) / 10} / {goal}
          {unit}
        </span>
      </div>
      <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color} ${over ? "opacity-80" : ""}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-xs text-gray-400">
        {over
          ? `${Math.round((consumed - goal) * 10) / 10}${unit} sobre la meta`
          : `${Math.round(remaining * 10) / 10}${unit} restante${unit === "kcal" ? "s" : "s"}`}
      </p>
    </div>
  );
}

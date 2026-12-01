import { ui } from "@/components/ui";
import { formatNumber } from "@/lib/number";
import { mealTypeLabels } from "@/lib/meal-plan";
import { formatDay } from "@/lib/workout";
import type { DaySummary, Totals } from "@/lib/meal-log";

// Totales del día frente a la meta y lista de comidas (RF-20, RF-21). La usan el cliente y el
// nutricionista. Cada barra lleva el número en texto: el color nunca es el único indicador.

const kcal = (value: number) => formatNumber(Math.round(value)).replace(/,00$/, "");

function Bar({ label, value, goal, unit, percent }: { label: string; value: string; goal: string | null; unit: string; percent: number | null }) {
  return (
    <div>
      <div className="flex flex-wrap justify-between gap-x-2 text-sm">
        <span className="font-semibold text-neutral-700">{label}</span>
        <span className="text-neutral-600">
          {value}
          {goal ? ` de ${goal}` : ""} {unit}
          {percent !== null && <strong className="ml-1 text-neutral-800">· {formatNumber(percent)} %</strong>}
        </span>
      </div>
      {percent !== null && (
        <div className="mt-1 h-2 overflow-hidden rounded-full bg-neutral-100" aria-hidden="true">
          <div className="h-full rounded-full bg-primary-500" style={{ width: `${Math.min(percent, 100)}%` }} />
        </div>
      )}
    </div>
  );
}

export function DayCompliance({ day, target }: { day: DaySummary; target: Totals | null }) {
  const c = day.compliance;
  return (
    <div className="grid gap-3">
      <Bar label="Calorías" value={kcal(day.totals.calories)} goal={target ? kcal(target.calories) : null} unit="kcal" percent={c?.calories ?? null} />
      <Bar label="Proteína" value={formatNumber(day.totals.proteinG)} goal={target ? formatNumber(target.proteinG) : null} unit="g" percent={c?.proteinG ?? null} />
      <Bar label="Carbohidratos" value={formatNumber(day.totals.carbsG)} goal={target ? formatNumber(target.carbsG) : null} unit="g" percent={c?.carbsG ?? null} />
      <Bar label="Grasas" value={formatNumber(day.totals.fatG)} goal={target ? formatNumber(target.fatG) : null} unit="g" percent={c?.fatG ?? null} />
      {!target && <p className="text-sm text-neutral-500">Sin meta definida: el cumplimiento se muestra cuando haya una meta.</p>}
    </div>
  );
}

export function MealDays({ days, target, emptyText }: { days: DaySummary[]; target: Totals | null; emptyText: string }) {
  if (days.length === 0) return <p className="mt-4 text-neutral-600">{emptyText}</p>;
  return (
    <ol className="mt-4 grid gap-4">
      {days.map((day) => (
        <li key={day.date} className={ui.card}>
          <h3 className={`${ui.cardTitle} first-letter:uppercase`}>{formatDay(day.date)}</h3>
          <div className="mt-3 grid gap-5 lg:grid-cols-2">
            <DayCompliance day={day} target={target} />
            <ul className="grid content-start gap-2">
              {day.meals.map((meal) => (
                <li key={meal.id} className="rounded-lg border border-neutral-200 p-3">
                  <div className="flex flex-wrap justify-between gap-x-3">
                    <span className="font-semibold text-neutral-800">{mealTypeLabels[meal.mealType]}</span>
                    <span className="text-sm text-neutral-600">{kcal(meal.calories)} kcal</span>
                  </div>
                  <p className="text-neutral-700">{meal.description}</p>
                  <p className="text-sm text-neutral-500">
                    P {formatNumber(meal.proteinG)} g · C {formatNumber(meal.carbsG)} g · G {formatNumber(meal.fatG)} g
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </li>
      ))}
    </ol>
  );
}

import { ui } from "@/components/ui";
import { formatNumber } from "@/lib/number";
import { dayTitle, formatServing, mealTypeLabels, type MealPlan, type Totals } from "@/lib/meal-plan";
import type { MacroTarget } from "@/lib/macro-target";

// Vista del plan alimenticio (RF-19): un bloque plegable por día con sus comidas, los
// alimentos con sus porciones y los totales. La usan el cliente y los profesionales.
// Si hay meta vigente, cada día muestra cuánto se acerca a ella.

const kcal = (value: number) => formatNumber(Math.round(value)).replace(/,00$/, "");

export function TotalsLine({ totals, target }: { totals: Totals; target?: MacroTarget | null }) {
  const parts = [
    `${kcal(totals.calories)}${target ? ` de ${kcal(target.calories)}` : ""} kcal`,
    `P ${formatNumber(totals.proteinG)} g`,
    `C ${formatNumber(totals.carbsG)} g`,
    `G ${formatNumber(totals.fatG)} g`,
  ];
  return <p className="text-sm text-neutral-600">{parts.join(" · ")}</p>;
}

export function MealPlanView({ plan, target }: { plan: MealPlan; target?: MacroTarget | null }) {
  return (
    <div className="mt-4 grid gap-4">
      {plan.days.map((day, index) => (
        <details
          key={day.id}
          open={index === 0}
          className="group rounded-xl border border-neutral-200 bg-white shadow-sm"
        >
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 md:px-6 [&::-webkit-details-marker]:hidden">
            <span>
              <span className={ui.cardTitle}>{dayTitle(day, plan.days.length)}</span>
              <TotalsLine totals={day.totals} target={target} />
            </span>
            <span aria-hidden="true" className="text-primary-600 transition-transform group-open:rotate-180">
              ▾
            </span>
          </summary>
          <div className="grid gap-3 border-t border-neutral-100 px-5 py-4 md:px-6">
            {day.meals.map((meal) => (
              <section key={meal.id} className="rounded-lg border border-neutral-200 p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-semibold text-neutral-800">{mealTypeLabels[meal.mealType]}</h3>
                  <span className="text-sm text-neutral-500">{kcal(meal.totals.calories)} kcal</span>
                </div>
                {meal.notes && <p className="mt-1 whitespace-pre-line text-sm text-neutral-600">{meal.notes}</p>}
                <ul className="mt-2 grid gap-1">
                  {meal.items.map((item) => (
                    <li key={item.id} className="flex flex-wrap justify-between gap-x-3 text-neutral-700">
                      <span>
                        {item.food.name}
                        {item.notes && <span className="text-sm text-neutral-500"> ({item.notes})</span>}
                      </span>
                      <span className="text-sm">
                        {formatNumber(item.quantity)} × {formatServing(item.food)}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </details>
      ))}
    </div>
  );
}

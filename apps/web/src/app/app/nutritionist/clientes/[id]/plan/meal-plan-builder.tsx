"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { ui } from "@/components/ui";
import { formatNumber, formatNumberInput } from "@/lib/number";
import type { MacroTarget } from "@/lib/macro-target";
import {
  dayLabels,
  formatServing,
  mealTypeLabels,
  parseQuantity,
  totalsOf,
  type DayDraft,
  type Food,
  type ItemDraft,
  type MealDraft,
  type MealPlanDraft,
  type MealType,
} from "@/lib/meal-plan";
import { saveMealPlan } from "./actions";

// Formulario del plan alimenticio (RF-18): días (1 a 7), comidas de cada día y alimentos de
// cada comida con sus porciones. Todo vive en el estado de React hasta que se guarda; la
// Server Action manda el plan completo a la API, que valida y devuelve errores con la ruta de
// cada campo ("days.0.meals.1.items.0.quantity"). Los totales en vivo son solo una guía.

const smallButton =
  "inline-flex min-h-10 items-center rounded-lg px-3 text-sm font-semibold text-primary-600 " +
  "hover:bg-primary-50 disabled:cursor-not-allowed disabled:text-neutral-400 disabled:hover:bg-transparent " +
  "focus-visible:outline-2 focus-visible:outline-primary-500";

// Claves para lo que se agrega después del primer dibujo (el borrador inicial trae las suyas).
let keySequence = 0;
const nextKey = () => `n${++keySequence}`;
const newItem = (): ItemDraft => ({ key: nextKey(), foodId: "", quantity: "1", notes: "" });
const newMeal = (mealType: MealType): MealDraft => ({ key: nextKey(), mealType, notes: "", items: [newItem()] });

function move<T>(list: T[], index: number, step: -1 | 1): T[] {
  const target = index + step;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  [copy[index], copy[target]] = [copy[target], copy[index]];
  return copy;
}

const kcal = (value: number) => formatNumber(Math.round(value)).replace(/,00$/, "");

export function MealPlanBuilder({
  clientId,
  cancelHref,
  foods,
  target,
  initialDraft,
}: {
  clientId: string;
  cancelHref: string;
  foods: Food[];
  target: MacroTarget | null;
  initialDraft: MealPlanDraft;
}) {
  const [draft, setDraft] = useState(initialDraft);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const alertRef = useRef<HTMLParagraphElement>(null);
  const foodById = new Map(foods.map((food) => [food.id, food]));
  const error = (path: string) => errors[path];

  // Cambios de estructura (agregar, quitar, mover): las rutas de los errores ya no coinciden.
  const changeDays = (update: (days: DayDraft[]) => DayDraft[]) => {
    setErrors({});
    setDraft((current) => ({ ...current, days: update(current.days) }));
  };
  const changeDay = (d: number, update: (day: DayDraft) => DayDraft) =>
    changeDays((days) => days.map((day, i) => (i === d ? update(day) : day)));
  const changeMeal = (d: number, m: number, update: (meal: MealDraft) => MealDraft) =>
    changeDay(d, (day) => ({ ...day, meals: day.meals.map((meal, j) => (j === m ? update(meal) : meal)) }));
  // Editar un alimento no cambia la estructura: solo se borran los errores de ese alimento.
  const changeItem = (d: number, m: number, i: number, patch: Partial<ItemDraft>) => {
    const prefix = `days.${d}.meals.${m}.items.${i}.`;
    setErrors((current) => Object.fromEntries(Object.entries(current).filter(([path]) => !path.startsWith(prefix))));
    setDraft((current) => ({
      ...current,
      days: current.days.map((day, x) =>
        x !== d
          ? day
          : {
              ...day,
              meals: day.meals.map((meal, y) =>
                y !== m ? meal : { ...meal, items: meal.items.map((item, k) => (k === i ? { ...item, ...patch } : item)) },
              ),
            },
      ),
    }));
  };

  const usedDays = new Set(draft.days.map((day) => day.dayNumber));
  const freeDay = [1, 2, 3, 4, 5, 6, 7].find((n) => !usedDays.has(n));

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setMessage(null);
    startTransition(async () => {
      // Si todo sale bien, la acción redirige al detalle del cliente y no vuelve aquí.
      const result = await saveMealPlan(clientId, draft);
      setErrors(result.fieldErrors);
      setMessage(result.message);
      requestAnimationFrame(() => alertRef.current?.focus());
    });
  };

  return (
    <form onSubmit={submit} noValidate className="mt-6 grid gap-6">
      {message && (
        <p ref={alertRef} tabIndex={-1} role="alert" className={ui.alertDanger}>
          <strong>Error:</strong> {message}
        </p>
      )}

      <section className={`${ui.card} grid gap-5`}>
        <div>
          <label htmlFor="title" className={ui.label}>
            Título del plan *:
          </label>
          <input
            id="title"
            value={draft.title}
            maxLength={100}
            onChange={(event) => setDraft({ ...draft, title: event.target.value })}
            aria-invalid={error("title") ? true : undefined}
            className={`${ui.input} ${error("title") ? ui.inputError : ""}`}
          />
          <p className={`mt-1 text-sm ${error("title") ? "text-danger" : "text-neutral-500"}`}>
            {error("title") ?? "Por ejemplo: Déficit moderado"}
          </p>
        </div>
        <div>
          <label htmlFor="notes" className={ui.label}>
            Notas del plan (opcional):
          </label>
          <textarea
            id="notes"
            rows={2}
            maxLength={500}
            value={draft.notes}
            onChange={(event) => setDraft({ ...draft, notes: event.target.value })}
            className={`${ui.input} ${error("notes") ? ui.inputError : ""}`}
          />
          {error("notes") && <p className="mt-1 text-sm text-danger">{error("notes")}</p>}
        </div>
        <p className="text-sm text-neutral-600">
          Un plan de un solo día vale para todos los días. Meta del cliente:{" "}
          {target
            ? `${kcal(target.calories)} kcal · P ${formatNumber(target.proteinG)} g · C ${formatNumber(target.carbsG)} g · G ${formatNumber(target.fatG)} g`
            : "todavía no tiene."}
        </p>
      </section>

      {error("days") && (
        <p role="alert" className={ui.alertDanger}>
          {error("days")}
        </p>
      )}

      {draft.days.map((day, d) => {
        const dayTotals = totalsOf(
          day.meals.flatMap((meal) =>
            meal.items.map((item) => ({ food: foodById.get(item.foodId), quantity: parseQuantity(item.quantity) })),
          ),
        );
        return (
          <section key={day.key} className={`${ui.card} grid gap-4`} aria-label={`Día ${d + 1} del plan`}>
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <label htmlFor={`${day.key}-day`} className={ui.label}>
                  Día *:
                </label>
                <select
                  id={`${day.key}-day`}
                  value={day.dayNumber}
                  onChange={(event) => changeDay(d, (x) => ({ ...x, dayNumber: Number(event.target.value) }))}
                  className={`${ui.input} ${error(`days.${d}.dayNumber`) ? ui.inputError : ""}`}
                >
                  {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                    <option key={n} value={n} disabled={n !== day.dayNumber && usedDays.has(n)}>
                      {dayLabels[n]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="min-w-0 flex-1">
                <label htmlFor={`${day.key}-name`} className={ui.label}>
                  Nombre (opcional):
                </label>
                <input
                  id={`${day.key}-name`}
                  value={day.name}
                  maxLength={60}
                  placeholder="Por ejemplo: Día de pierna"
                  onChange={(event) => {
                    const value = event.target.value;
                    setDraft((current) => ({
                      ...current,
                      days: current.days.map((x, i) => (i === d ? { ...x, name: value } : x)),
                    }));
                  }}
                  className={ui.input}
                />
              </div>
              <button
                type="button"
                className={`${smallButton} text-danger`}
                disabled={draft.days.length === 1}
                onClick={() => changeDays((days) => days.filter((_, i) => i !== d))}
              >
                Quitar día
              </button>
            </div>
            {error(`days.${d}.dayNumber`) && <p className="text-sm text-danger">{error(`days.${d}.dayNumber`)}</p>}
            <p className="text-sm font-semibold text-neutral-700">
              Total del día: {kcal(dayTotals.calories)}
              {target ? ` de ${kcal(target.calories)}` : ""} kcal · P {formatNumber(dayTotals.proteinG)} g · C{" "}
              {formatNumber(dayTotals.carbsG)} g · G {formatNumber(dayTotals.fatG)} g
            </p>
            {error(`days.${d}.meals`) && <p className="text-sm text-danger">{error(`days.${d}.meals`)}</p>}

            {day.meals.map((meal, m) => {
              const base = `days.${d}.meals.${m}`;
              return (
                <div key={meal.key} className="grid gap-3 rounded-lg border border-neutral-200 p-4">
                  <div className="flex flex-wrap items-end gap-2">
                    <div>
                      <label htmlFor={`${meal.key}-type`} className={ui.label}>
                        Comida *:
                      </label>
                      <select
                        id={`${meal.key}-type`}
                        value={meal.mealType}
                        onChange={(event) => changeMeal(d, m, (x) => ({ ...x, mealType: event.target.value as MealType }))}
                        className={ui.input}
                      >
                        {Object.entries(mealTypeLabels).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="ml-auto flex flex-wrap gap-1">
                      <button type="button" className={smallButton} disabled={m === 0} onClick={() => changeDay(d, (x) => ({ ...x, meals: move(x.meals, m, -1) }))} aria-label={`Subir ${mealTypeLabels[meal.mealType]}`}>
                        ↑ Subir
                      </button>
                      <button type="button" className={smallButton} disabled={m === day.meals.length - 1} onClick={() => changeDay(d, (x) => ({ ...x, meals: move(x.meals, m, 1) }))} aria-label={`Bajar ${mealTypeLabels[meal.mealType]}`}>
                        ↓ Bajar
                      </button>
                      <button type="button" className={`${smallButton} text-danger`} disabled={day.meals.length === 1} onClick={() => changeDay(d, (x) => ({ ...x, meals: x.meals.filter((_, j) => j !== m) }))}>
                        Quitar comida
                      </button>
                    </div>
                  </div>
                  {error(`${base}.items`) && <p className="text-sm text-danger">{error(`${base}.items`)}</p>}

                  <ul className="grid gap-3">
                    {meal.items.map((item, i) => {
                      const path = `${base}.items.${i}`;
                      const food = foodById.get(item.foodId);
                      return (
                        <li key={item.key} className="grid gap-2 sm:grid-cols-[1fr_7rem_auto] sm:items-start">
                          <div>
                            <label htmlFor={`${item.key}-food`} className="sr-only">
                              Alimento
                            </label>
                            <select
                              id={`${item.key}-food`}
                              value={item.foodId}
                              onChange={(event) => changeItem(d, m, i, { foodId: event.target.value })}
                              aria-invalid={error(`${path}.foodId`) ? true : undefined}
                              className={`${ui.input} ${error(`${path}.foodId`) ? ui.inputError : ""}`}
                            >
                              <option value="">Elige un alimento</option>
                              {foods.map((option) => (
                                <option key={option.id} value={option.id}>
                                  {option.name} ({formatServing(option)})
                                </option>
                              ))}
                            </select>
                            {error(`${path}.foodId`) && <p className="mt-1 text-sm text-danger">{error(`${path}.foodId`)}</p>}
                          </div>
                          <div>
                            <label htmlFor={`${item.key}-qty`} className="sr-only">
                              Porciones
                            </label>
                            <div className="flex items-center gap-1">
                              <input
                                id={`${item.key}-qty`}
                                inputMode="decimal"
                                maxLength={6}
                                value={item.quantity}
                                onChange={(event) => {
                                  const input = event.target;
                                  const result = formatNumberInput(
                                    input.value,
                                    input.selectionStart ?? input.value.length,
                                    (event.nativeEvent as InputEvent).data ?? null,
                                  );
                                  if (result.value !== input.value) {
                                    input.value = result.value;
                                    input.setSelectionRange(result.caret, result.caret);
                                  }
                                  changeItem(d, m, i, { quantity: result.value });
                                }}
                                aria-invalid={error(`${path}.quantity`) ? true : undefined}
                                className={`${ui.input} ${error(`${path}.quantity`) ? ui.inputError : ""}`}
                              />
                              <span className="text-sm text-neutral-500">×</span>
                            </div>
                            <p className="mt-1 text-xs text-neutral-500">
                              {food ? `${formatServing(food)} · ${kcal(food.calories * parseQuantity(item.quantity))} kcal` : "porciones"}
                            </p>
                            {error(`${path}.quantity`) && <p className="mt-1 text-sm text-danger">{error(`${path}.quantity`)}</p>}
                          </div>
                          <button
                            type="button"
                            className={`${smallButton} text-danger`}
                            disabled={meal.items.length === 1}
                            onClick={() => changeMeal(d, m, (x) => ({ ...x, items: x.items.filter((_, k) => k !== i) }))}
                            aria-label={`Quitar ${food?.name ?? "el alimento"}`}
                          >
                            ✕
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  <button
                    type="button"
                    className={`${ui.btnSecondary} justify-self-start`}
                    disabled={meal.items.length >= 20}
                    onClick={() => changeMeal(d, m, (x) => ({ ...x, items: [...x.items, newItem()] }))}
                  >
                    + Agregar alimento
                  </button>
                </div>
              );
            })}

            <button
              type="button"
              className={`${ui.btnOutline} justify-self-start`}
              disabled={day.meals.length >= 8}
              onClick={() => changeDay(d, (x) => ({ ...x, meals: [...x.meals, newMeal("SNACK")] }))}
            >
              + Agregar comida
            </button>
          </section>
        );
      })}

      <button
        type="button"
        className={`${ui.btnOutline} justify-self-start`}
        disabled={freeDay === undefined}
        onClick={() =>
          freeDay !== undefined &&
          changeDays((days) => [...days, { key: nextKey(), dayNumber: freeDay, name: "", meals: [newMeal("BREAKFAST")] }])
        }
      >
        + Agregar día
      </button>

      <div className="flex flex-wrap gap-3 border-t border-neutral-200 pt-6">
        <button type="submit" disabled={pending} className={ui.btnPrimary}>
          {pending ? "Guardando..." : "Guardar plan"}
        </button>
        <Link href={cancelHref} className={ui.btnOutline}>
          Cancelar
        </Link>
      </div>
    </form>
  );
}

"use client";

import { useActionState } from "react";
import { ui } from "@/components/ui";
import { FormField } from "@/components/form-field";
import { formatIntegerInput, formatNumberInput } from "@/lib/number";
import { mealTypeLabels } from "@/lib/meal-plan";
import { MEAL_LOG_LIMITS } from "@/lib/meal-log";
import { saveMealLog, type MealLogState } from "./actions";

// Formulario para registrar una comida (RF-20): fecha, tipo, qué comió y calorías y macros
// estimados. Números con el estándar ("60,5" g).
const initialState: MealLogState = { status: "idle" };

export function MealLogForm({ today, minDate }: { today: string; minDate: string }) {
  const [state, formAction, pending] = useActionState(saveMealLog, initialState);
  const values = state.values ?? { loggedOn: today, mealType: "BREAKFAST" };
  const error = (name: string) => state.fieldErrors?.[name]?.[0];
  const number = (name: string, integer = false) => ({
    name,
    defaultValue: values[name] ?? "",
    error: error(name),
    inputMode: integer ? ("numeric" as const) : ("decimal" as const),
    sanitize: integer ? formatIntegerInput : formatNumberInput,
    max: 8,
    required: true,
  });

  return (
    <form key={JSON.stringify(values)} action={formAction} noValidate className="grid gap-5">
      {state.status === "error" && state.message && (
        <p role="alert" className={ui.alertDanger}>
          <strong>Error:</strong> {state.message}
        </p>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="loggedOn" className={ui.label}>
            Fecha *:
          </label>
          <input
            id="loggedOn"
            name="loggedOn"
            type="date"
            defaultValue={values.loggedOn}
            min={minDate}
            max={today}
            className={`${ui.input} ${error("loggedOn") ? ui.inputError : ""}`}
          />
          <p className={`mt-1 text-sm ${error("loggedOn") ? "text-danger" : "text-neutral-500"}`}>
            {error("loggedOn") ?? "Hoy o hasta 30 días atrás"}
          </p>
        </div>
        <div>
          <label htmlFor="mealType" className={ui.label}>
            Comida *:
          </label>
          <select id="mealType" name="mealType" defaultValue={values.mealType} className={ui.input}>
            {Object.entries(mealTypeLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          {error("mealType") && <p className="mt-1 text-sm text-danger">{error("mealType")}</p>}
        </div>
      </div>
      <FormField
        name="description"
        label="Qué comiste"
        defaultValue={values.description ?? ""}
        error={error("description")}
        max={MEAL_LOG_LIMITS.description}
        hint="Por ejemplo: arroz, frijoles, pollo y ensalada"
        required
      />
      <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
        <FormField {...number("calories", true)} label="Calorías" hint="Sin decimales" />
        <FormField {...number("proteinG")} label="Proteína" hint="En gramos" />
        <FormField {...number("carbsG")} label="Carbohidratos" hint="En gramos" />
        <FormField {...number("fatG")} label="Grasas" hint="En gramos" />
      </div>
      <button type="submit" disabled={pending} className={`${ui.btnPrimary} sm:justify-self-start`}>
        {pending ? "Guardando..." : "Guardar comida"}
      </button>
    </form>
  );
}

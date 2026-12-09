"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ui } from "@/components/ui";
import { FormField } from "@/components/form-field";
import { formatIntegerInput, formatNumberInput } from "@/lib/number";
import { moodLabels } from "@/lib/check-in";
import { sendCheckIn, type CheckInState } from "./actions";

// Formulario del check-in semanal (RF-23). Todo es opcional menos la semana; los rangos los
// valida la API. Números con el estándar ("62,5" kg, "8.500" pasos).
const initialState: CheckInState = { status: "idle" };

export function CheckInForm({
  weeks,
}: {
  weeks: { value: "current" | "previous"; label: string; sent: boolean }[];
}) {
  const [state, formAction, pending] = useActionState(sendCheckIn, initialState);
  const firstFree = weeks.find((week) => !week.sent)?.value ?? "current";
  const values = state.values ?? { week: firstFree };
  const error = (name: string) => state.fieldErrors?.[name]?.[0];
  const number = (name: string, max = 8, integer = false) => ({
    name,
    defaultValue: values[name] ?? "",
    error: error(name),
    inputMode: integer ? ("numeric" as const) : ("decimal" as const),
    sanitize: integer ? formatIntegerInput : formatNumberInput,
    max,
  });

  return (
    <form key={JSON.stringify(values)} action={formAction} noValidate className="grid gap-5">
      {state.status === "error" && state.message && (
        <p role="alert" className={ui.alertDanger}>
          <strong>Error:</strong> {state.message}
        </p>
      )}

      <fieldset>
        <legend className={ui.label}>Semana *:</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {weeks.map((week) => (
            <label
              key={week.value}
              className={`flex min-h-11 items-center gap-3 rounded-lg border px-3 ${week.sent ? "border-neutral-200 text-neutral-400" : "border-neutral-400"}`}
            >
              <input type="radio" name="week" value={week.value} defaultChecked={values.week === week.value} disabled={week.sent} />
              <span>
                {week.label}
                {week.sent && " (ya enviado)"}
              </span>
            </label>
          ))}
        </div>
        {error("week") && <p className="mt-1 text-sm text-danger">{error("week")}</p>}
      </fieldset>

      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">
        <FormField {...number("weightKg")} label="Peso (kg)" hint="Por ejemplo 62,5" />
        <FormField {...number("waistCm")} label="Cintura (cm)" hint="Por ejemplo 78" />
        <FormField {...number("sleepHours", 5)} label="Sueño (h)" hint="Promedio por noche" />
        <FormField {...number("avgDailySteps", 7, true)} label="Pasos por día" hint="Promedio de la semana" />
        <FormField {...number("adherence", 3, true)} label="Adherencia (%)" hint="De 0 a 100" />
        <div>
          <label htmlFor="mood" className={ui.label}>
            Ánimo (opcional):
          </label>
          <select id="mood" name="mood" defaultValue={values.mood ?? ""} className={`${ui.input} ${error("mood") ? ui.inputError : ""}`}>
            <option value="">Sin indicar</option>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n} · {moodLabels[n]}
              </option>
            ))}
          </select>
          {error("mood") && <p className="mt-1 text-sm text-danger">{error("mood")}</p>}
        </div>
      </div>

      <FormField
        name="notes"
        label="Notas"
        defaultValue={values.notes ?? ""}
        error={error("notes")}
        max={1000}
        hint="Cómo te sentiste, qué te costó, molestias"
        multiline
      />

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={pending} className={ui.btnPrimary}>
          {pending ? "Enviando..." : "Enviar check-in"}
        </button>
        <Link href="/app/client/check-ins" className={ui.btnOutline}>
          Cancelar
        </Link>
      </div>
    </form>
  );
}

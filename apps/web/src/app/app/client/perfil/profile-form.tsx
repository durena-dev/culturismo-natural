"use client";

import { useActionState } from "react";
import { ui } from "@/components/ui";
import { FormField } from "@/components/form-field";
import { experienceLabels } from "@/lib/experience";
import { formatNumberInput } from "@/lib/number";
import { saveProfile, type ProfileState } from "./actions";

// Mismos máximos que la API (apps/api/src/schemas/client-profile.ts).
const MAX = { measure: 10, long: 500, optional: 1000 };

const initialState: ProfileState = { status: "idle" };

export function ProfileForm({
  mode,
  initialValues,
}: {
  mode: "onboarding" | "edit";
  initialValues: Record<string, string>;
}) {
  const [state, formAction, pending] = useActionState(saveProfile, initialState);
  const values = state.values ?? initialValues;

  const field = (name: string) => ({
    name,
    defaultValue: values[name] ?? "",
    error: state.fieldErrors?.[name]?.[0],
  });
  const experienceError = state.fieldErrors?.experienceLevel?.[0];

  // noValidate: los errores por campo los da la API (rangos y obligatorios).
  // key: al guardar, React vuelve a montar el formulario con los valores guardados.
  return (
    <form key={JSON.stringify(values)} action={formAction} noValidate className="grid gap-5">
      <input type="hidden" name="mode" value={mode} />

      {state.status === "error" && state.message && (
        <p role="alert" className={ui.alertDanger}>
          <strong>Error:</strong> {state.message}
        </p>
      )}
      {state.status === "success" && (
        <p role="status" className={ui.alertSuccess}>
          <strong>Listo:</strong> tu perfil se guardó.
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          {...field("heightCm")}
          label="Altura (cm)"
          inputMode="decimal"
          sanitize={formatNumberInput}
          max={MAX.measure}
          hint="En centímetros, entre 100 y 250. Por ejemplo 172"
          required
        />
        <FormField
          {...field("weightKg")}
          label="Peso (kg)"
          inputMode="decimal"
          sanitize={formatNumberInput}
          max={MAX.measure}
          hint="En kilos, entre 30 y 300. Decimales con coma: 62,5"
          required
        />
      </div>

      <FormField {...field("goal")} label="Meta" max={MAX.long} multiline required />

      <div>
        <label htmlFor="experienceLevel" className={ui.label}>
          Experiencia entrenando *:
        </label>
        <select
          id="experienceLevel"
          name="experienceLevel"
          defaultValue={values.experienceLevel ?? ""}
          aria-invalid={experienceError ? true : undefined}
          aria-describedby={experienceError ? "experienceLevel-error" : undefined}
          className={`${ui.input} ${experienceError ? ui.inputError : ""}`}
        >
          <option value="" disabled>
            Elige una opción
          </option>
          {Object.entries(experienceLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {experienceError && (
          <p id="experienceLevel-error" className="mt-1 text-sm text-danger">
            {experienceError}
          </p>
        )}
      </div>

      <FormField
        {...field("injuries")}
        label="Lesiones o molestias"
        max={MAX.optional}
        hint="Si no tienes, déjalo vacío."
        multiline
      />
      <FormField
        {...field("availability")}
        label="Disponibilidad (días y horarios)"
        max={MAX.long}
        multiline
        required
      />

      <button type="submit" disabled={pending} className={`${ui.btnPrimary} sm:justify-self-start`}>
        {pending ? "Guardando..." : mode === "onboarding" ? "Guardar y continuar" : "Guardar cambios"}
      </button>
    </form>
  );
}

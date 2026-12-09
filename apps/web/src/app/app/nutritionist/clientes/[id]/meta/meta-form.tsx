"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ui } from "@/components/ui";
import { FormField } from "@/components/form-field";
import { formatIntegerInput, formatNumberInput } from "@/lib/number";
import { saveMacroTarget, type MacroTargetState } from "./actions";

// Formulario de la meta diaria (RF-17). Números con el estándar: "2.450" kcal, "220,5" g.
const initialState: MacroTargetState = { status: "idle" };

export function MetaForm({
  clientId,
  cancelHref,
  initialValues,
}: {
  clientId: string;
  cancelHref: string;
  initialValues: Record<string, string>;
}) {
  const [state, formAction, pending] = useActionState(saveMacroTarget, initialState);
  const values = state.values ?? initialValues;
  const field = (name: string, integer = false) => ({
    name,
    defaultValue: values[name] ?? "",
    error: state.fieldErrors?.[name]?.[0],
    inputMode: integer ? ("numeric" as const) : ("decimal" as const),
    sanitize: integer ? formatIntegerInput : formatNumberInput,
    max: 9,
    required: true,
  });

  return (
    <form key={JSON.stringify(values)} action={formAction} noValidate className="grid gap-5">
      <input type="hidden" name="clientId" value={clientId} />
      {state.status === "error" && state.message && (
        <p role="alert" className={ui.alertDanger}>
          <strong>Error:</strong> {state.message}
        </p>
      )}

      <FormField {...field("calories", true)} label="Calorías por día (kcal)" hint="Sin decimales, por ejemplo 2.450" />
      <div className="grid gap-5 sm:grid-cols-3">
        <FormField {...field("proteinG")} label="Proteína (g)" hint="Por ejemplo 150" />
        <FormField {...field("carbsG")} label="Carbohidratos (g)" hint="Por ejemplo 220,5" />
        <FormField {...field("fatG")} label="Grasas (g)" hint="Por ejemplo 60" />
      </div>

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={pending} className={ui.btnPrimary}>
          {pending ? "Guardando..." : "Guardar meta"}
        </button>
        <Link href={cancelHref} className={ui.btnOutline}>
          Cancelar
        </Link>
      </div>
    </form>
  );
}

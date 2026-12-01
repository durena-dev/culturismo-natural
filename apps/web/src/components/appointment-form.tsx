"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ui } from "@/components/ui";
import { FormField } from "@/components/form-field";
import { createAppointment, type CreateAppointmentState } from "@/lib/appointment-actions";
import { appointmentTypeLabels } from "@/lib/appointment";

// Formulario para agendar una cita (RF-27): fecha y hora (de Costa Rica), duración, tipo y
// notas. La fecha mínima es ahora; la que vale es la validación de la API.
const initialState: CreateAppointmentState = { status: "idle" };

export function AppointmentForm({
  clientId,
  basePath,
  minDateTime,
  defaultType,
}: {
  clientId: string;
  basePath: string;
  minDateTime: string;
  defaultType: string;
}) {
  const [state, formAction, pending] = useActionState(createAppointment, initialState);
  const values = state.values ?? { durationMinutes: "30", type: defaultType };
  const error = (name: string) => state.fieldErrors?.[name]?.[0];

  return (
    <form key={JSON.stringify(values)} action={formAction} noValidate className="grid gap-5">
      <input type="hidden" name="clientId" value={clientId} />
      <input type="hidden" name="basePath" value={basePath} />
      {state.status === "error" && state.message && (
        <p role="alert" className={ui.alertDanger}>
          <strong>Error:</strong> {state.message}
        </p>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="startsAt" className={ui.label}>
            Fecha y hora *:
          </label>
          <input
            id="startsAt"
            name="startsAt"
            type="datetime-local"
            min={minDateTime}
            defaultValue={values.startsAt ?? ""}
            aria-invalid={error("startsAt") ? true : undefined}
            className={`${ui.input} ${error("startsAt") ? ui.inputError : ""}`}
          />
          <p className={`mt-1 text-sm ${error("startsAt") ? "text-danger" : "text-neutral-500"}`}>
            {error("startsAt") ?? "Hora de Costa Rica"}
          </p>
        </div>
        <div>
          <label htmlFor="type" className={ui.label}>
            Tipo *:
          </label>
          <select id="type" name="type" defaultValue={values.type} className={ui.input}>
            {Object.entries(appointmentTypeLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          {error("type") && <p className="mt-1 text-sm text-danger">{error("type")}</p>}
        </div>
      </div>
      <FormField
        name="durationMinutes"
        label="Duración (minutos)"
        defaultValue={values.durationMinutes ?? "30"}
        error={error("durationMinutes")}
        inputMode="numeric"
        max={3}
        hint="De 1 a 240"
        required
      />
      <FormField name="notes" label="Notas" defaultValue={values.notes ?? ""} error={error("notes")} max={500} hint="Por ejemplo: traer el registro de comidas" multiline />
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={pending} className={ui.btnPrimary}>
          {pending ? "Agendando..." : "Agendar cita"}
        </button>
        <Link href={`${basePath}/clientes/${clientId}`} className={ui.btnOutline}>
          Cancelar
        </Link>
      </div>
    </form>
  );
}

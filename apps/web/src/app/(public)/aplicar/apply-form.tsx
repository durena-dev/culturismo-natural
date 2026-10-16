"use client";

import { useActionState, useState } from "react";
import { ui } from "@/components/ui";
import { submitLead, type ApplyState } from "./actions";

const initialState: ApplyState = { status: "idle" };

// Mismos máximos que la API (apps/api/src/schemas/lead.ts).
const MAX = {
  fullName: 120,
  email: 254,
  whatsapp: 30,
  long: 500,
  optional: 1000,
};

export function ApplyForm() {
  const [state, formAction, pending] = useActionState(submitLead, initialState);

  if (state.status === "success") {
    return (
      <div role="status" className={ui.alertSuccess}>
        <p className="font-bold">¡Solicitud enviada!</p>
        <p className="mt-1">
          Nuestro equipo la revisará y te contactará por correo o WhatsApp.
        </p>
      </div>
    );
  }

  // noValidate: los errores por campo los da la API, igual para todos los clientes.
  return (
    <form action={formAction} noValidate className="grid gap-5">
      {state.status === "error" && state.message && (
        <p role="alert" className={ui.alertDanger}>
          <strong>Error:</strong> {state.message}
        </p>
      )}

      <Field state={state} name="fullName" label="Nombre completo" max={MAX.fullName} required />
      <Field state={state} name="email" label="Correo" type="email" max={MAX.email} required />
      <Field
        state={state}
        name="whatsapp"
        label="WhatsApp"
        type="tel"
        max={MAX.whatsapp}
        hint="Por ejemplo +506 8888 8888"
        required
      />
      <Field state={state} name="goal" label="Objetivo" max={MAX.long} multiline required />
      <Field
        state={state}
        name="experience"
        label="Experiencia entrenando"
        max={MAX.long}
        multiline
        required
      />
      <Field
        state={state}
        name="availability"
        label="Disponibilidad (días y horarios)"
        max={MAX.long}
        multiline
        required
      />
      <Field state={state} name="injuries" label="Lesiones" max={MAX.optional} multiline />
      <Field state={state} name="message" label="Mensaje" max={MAX.optional} multiline />

      {/* RNF-05 (Ley N.º 8968). TEXTO PROVISIONAL: el aviso legal no está definido. */}
      <p className="text-sm text-neutral-500">
        Usaremos estos datos solo para evaluar tu solicitud y contactarte. Texto
        provisional del aviso de privacidad.
      </p>

      <button type="submit" disabled={pending} className={ui.btnPrimary}>
        {pending ? "Enviando..." : "Enviar solicitud"}
      </button>
    </form>
  );
}

function Field({
  state,
  name,
  label,
  max,
  hint,
  type = "text",
  multiline = false,
  required = false,
}: {
  state: ApplyState;
  name: string;
  label: string;
  max: number;
  hint?: string;
  type?: string;
  multiline?: boolean;
  required?: boolean;
}) {
  const initial = state.values?.[name] ?? "";
  const [length, setLength] = useState(initial.length);
  const error = state.fieldErrors?.[name]?.[0];
  const errorId = `${name}-error`;
  const hintId = `${name}-hint`;

  const common = {
    id: name,
    name,
    maxLength: max,
    defaultValue: initial,
    onChange: (
      event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => setLength(event.target.value.length),
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId : hint ? hintId : undefined,
    className: `${ui.input} ${error ? ui.inputError : ""}`,
  };

  return (
    <div>
      <label htmlFor={name} className={ui.label}>
        {label}
        {required ? " *" : " (opcional)"}:
      </label>
      {multiline ? <textarea rows={3} {...common} /> : <input type={type} {...common} />}
      <div className="mt-1 flex justify-between gap-2 text-sm">
        <span>
          {error ? (
            <span id={errorId} className="text-danger">
              {error}
            </span>
          ) : (
            hint && (
              <span id={hintId} className="text-neutral-500">
                {hint}
              </span>
            )
          )}
        </span>
        {multiline && (
          <span className="shrink-0 text-neutral-500">
            {length}/{max}
          </span>
        )}
      </div>
    </div>
  );
}

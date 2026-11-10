"use client";

import { useActionState } from "react";
import { ui } from "@/components/ui";
import { FormField } from "@/components/form-field";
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

  const field = (name: string) => ({
    name,
    defaultValue: state.values?.[name] ?? "",
    error: state.fieldErrors?.[name]?.[0],
  });

  // noValidate: los errores por campo los da la API, igual para todos los clientes.
  return (
    <form action={formAction} noValidate className="grid gap-5">
      {state.status === "error" && state.message && (
        <p role="alert" className={ui.alertDanger}>
          <strong>Error:</strong> {state.message}
        </p>
      )}

      <FormField {...field("fullName")} label="Nombre completo" max={MAX.fullName} required />
      <FormField {...field("email")} label="Correo" type="email" max={MAX.email} required />
      <FormField
        {...field("whatsapp")}
        label="WhatsApp"
        type="tel"
        max={MAX.whatsapp}
        hint="Por ejemplo +506 8888 8888"
        required
      />
      <FormField {...field("goal")} label="Objetivo" max={MAX.long} multiline required />
      <FormField
        {...field("experience")}
        label="Experiencia entrenando"
        max={MAX.long}
        multiline
        required
      />
      <FormField
        {...field("availability")}
        label="Disponibilidad (días y horarios)"
        max={MAX.long}
        multiline
        required
      />
      <FormField {...field("injuries")} label="Lesiones" max={MAX.optional} multiline />
      <FormField {...field("message")} label="Mensaje" max={MAX.optional} multiline />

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

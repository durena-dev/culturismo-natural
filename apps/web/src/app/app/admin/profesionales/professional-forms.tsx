"use client";

import { useActionState, useState, useTransition } from "react";
import { ui } from "@/components/ui";
import { FormField } from "@/components/form-field";
import {
  createProfessional,
  setProfessionalActive,
  updateProfessional,
  type FormState,
} from "./actions";

// Mismos máximos que la API (apps/api/src/schemas/professional.ts).
const MAX = { fullName: 120, email: 254, phone: 30, specialty: 200, bio: 1000, license: 50 };

const initialState: FormState = { status: "idle" };

export type Professional = {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: "COACH" | "NUTRITIONIST";
  isActive: boolean;
  specialty: string | null;
  bio: string | null;
  licenseNumber: string | null;
  activeClients: number;
};

export function CreateProfessionalForm() {
  const [state, formAction, pending] = useActionState(createProfessional, initialState);
  // Al crear con éxito, se cambia la key del formulario para vaciarlo.
  const [formKey, setFormKey] = useState(0);
  const [lastState, setLastState] = useState(state);
  if (state !== lastState) {
    setLastState(state);
    if (state.status === "success") setFormKey((key) => key + 1);
  }

  const field = (name: string) => ({
    name,
    defaultValue: state.status === "error" ? (state.values?.[name] ?? "") : "",
    error: state.status === "error" ? state.fieldErrors?.[name]?.[0] : undefined,
  });

  return (
    <form key={formKey} action={formAction} noValidate className="grid gap-4">
      {state.status === "success" && (
        <p role="status" className={ui.alertSuccess}>
          Profesional creado. Para entrar, debe ir a Iniciar sesión y usar
          “¿Olvidaste tu contraseña?” con su correo.
        </p>
      )}
      {state.status === "error" && state.message && (
        <p role="alert" className={ui.alertDanger}>
          <strong>Error:</strong> {state.message}
        </p>
      )}

      <fieldset>
        <legend className={ui.label}>Rol *:</legend>
        <div className="flex flex-wrap gap-4">
          <label className="flex min-h-10 items-center gap-2">
            <input type="radio" name="role" value="COACH" defaultChecked={field("role").defaultValue !== "NUTRITIONIST"} />
            Coach
          </label>
          <label className="flex min-h-10 items-center gap-2">
            <input type="radio" name="role" value="NUTRITIONIST" defaultChecked={field("role").defaultValue === "NUTRITIONIST"} />
            Nutricionista
          </label>
        </div>
      </fieldset>
      <FormField {...field("fullName")} label="Nombre completo" max={MAX.fullName} required />
      <FormField {...field("email")} label="Correo" type="email" max={MAX.email} required />
      <ProfileFields field={field} />

      <button type="submit" disabled={pending} className={ui.btnPrimary}>
        {pending ? "Creando..." : "Crear profesional"}
      </button>
    </form>
  );
}

export function EditProfessionalForm({ professional }: { professional: Professional }) {
  const [state, formAction, pending] = useActionState(
    updateProfessional.bind(null, professional.id),
    initialState,
  );

  const field = (name: string) => ({
    name,
    id: `${professional.id}-${name}`,
    defaultValue:
      state.status === "error"
        ? (state.values?.[name] ?? "")
        : String(professional[name as keyof Professional] ?? ""),
    error: state.status === "error" ? state.fieldErrors?.[name]?.[0] : undefined,
  });

  return (
    <form action={formAction} noValidate className="mt-3 grid gap-4">
      {state.status === "success" && (
        <p role="status" className={ui.alertSuccess}>Cambios guardados.</p>
      )}
      {state.status === "error" && state.message && (
        <p role="alert" className={ui.alertDanger}>
          <strong>Error:</strong> {state.message}
        </p>
      )}
      <FormField {...field("fullName")} label="Nombre completo" max={MAX.fullName} required />
      <ProfileFields field={field} />
      <button type="submit" disabled={pending} className={ui.btnPrimary}>
        {pending ? "Guardando..." : "Guardar cambios"}
      </button>
    </form>
  );
}

function ProfileFields({
  field,
}: {
  field: (name: string) => { name: string; id?: string; defaultValue: string; error?: string };
}) {
  return (
    <>
      <FormField
        {...field("phone")}
        label="Teléfono"
        type="tel"
        max={MAX.phone}
        hint="Por ejemplo +506 8888 8888"
      />
      <FormField {...field("specialty")} label="Especialidad" max={MAX.specialty} />
      <FormField {...field("licenseNumber")} label="Número de licencia" max={MAX.license} />
      <FormField {...field("bio")} label="Biografía" max={MAX.bio} multiline />
    </>
  );
}

export function ActiveToggle({ professional }: { professional: Professional }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();
  const next = !professional.isActive;

  function toggle() {
    const question = next
      ? "¿Activar a este profesional?"
      : "¿Desactivar a este profesional? No podrá iniciar sesión.";
    if (!window.confirm(question)) return;
    startTransition(async () => {
      const result = await setProfessionalActive(professional.id, next);
      setError(result.error);
    });
  }

  return (
    <div>
      <button
        type="button"
        disabled={pending}
        onClick={toggle}
        className={next ? ui.btnSecondary : ui.btnDanger}
      >
        {next ? "Activar" : "Desactivar"}
      </button>
      {error && (
        <p role="alert" className={`${ui.alertDanger} mt-2`}>
          <strong>Error:</strong> {error}
        </p>
      )}
    </div>
  );
}

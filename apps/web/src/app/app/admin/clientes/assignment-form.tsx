"use client";

import { useActionState } from "react";
import { ui } from "@/components/ui";
import { assignProfessional, type AssignState } from "./actions";

const initialState: AssignState = { status: "idle" };
const roleLabel = { COACH: "Coach", NUTRITIONIST: "Nutricionista" } as const;

export function AssignmentForm({
  clientId,
  role,
  currentId,
  options,
}: {
  clientId: string;
  role: "COACH" | "NUTRITIONIST";
  currentId: string | null;
  options: { id: string; fullName: string }[];
}) {
  const [state, formAction, pending] = useActionState(
    assignProfessional.bind(null, clientId, role),
    initialState,
  );
  const id = `${clientId}-${role}`;

  return (
    <form action={formAction} className="grid gap-2">
      <label htmlFor={id} className={ui.label}>
        {roleLabel[role]}:
      </label>
      <div className="flex gap-2">
        <select
          id={id}
          name="professionalId"
          defaultValue={currentId ?? ""}
          className={ui.input}
        >
          <option value="">Sin asignar</option>
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.fullName}
            </option>
          ))}
        </select>
        <button type="submit" disabled={pending} className={ui.btnSecondary}>
          {pending ? "..." : "Guardar"}
        </button>
      </div>
      {state.status === "error" && (
        <p role="alert" className="text-sm text-danger">
          {state.message}
        </p>
      )}
      {state.status === "success" && (
        <p role="status" className="text-sm text-success">
          Guardado.
        </p>
      )}
    </form>
  );
}

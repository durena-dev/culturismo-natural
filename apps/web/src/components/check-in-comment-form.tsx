"use client";

import { useActionState } from "react";
import { ui } from "@/components/ui";
import { FormField } from "@/components/form-field";
import { commentCheckIn, type CommentState } from "@/lib/check-in-actions";

// Formulario para comentar un check-in (RF-25). Al guardar, el check-in queda "revisado".
const initialState: CommentState = { status: "idle" };

export function CheckInCommentForm({ checkInId, basePath }: { checkInId: string; basePath: string }) {
  const [state, formAction, pending] = useActionState(commentCheckIn, initialState);
  return (
    <form key={state.body ?? ""} action={formAction} noValidate className="grid gap-3">
      <input type="hidden" name="checkInId" value={checkInId} />
      <input type="hidden" name="basePath" value={basePath} />
      <FormField
        name="body"
        label="Tu comentario"
        defaultValue={state.body ?? ""}
        error={state.status === "error" ? state.message : undefined}
        max={1000}
        hint="El cliente lo verá en su historial"
        multiline
        required
      />
      <button type="submit" disabled={pending} className={`${ui.btnPrimary} justify-self-start`}>
        {pending ? "Guardando..." : "Comentar y marcar revisado"}
      </button>
    </form>
  );
}

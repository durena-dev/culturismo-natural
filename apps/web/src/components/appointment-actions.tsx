"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ui } from "@/components/ui";
import { changeAppointmentStatus } from "@/lib/appointment-actions";
import { actionLabels, type Appointment } from "@/lib/appointment";

// Botones de una cita: solo los cambios que la API dice que quien mira puede hacer ahora
// (allowedStatuses). Cancelar pide confirmación porque no se puede deshacer.
export function AppointmentActions({ appointment }: { appointment: Appointment }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  if (appointment.allowedStatuses.length === 0) return null;

  const change = (status: string) => {
    if (status === "CANCELED" && !window.confirm("¿Cancelar esta cita? No se puede deshacer.")) return;
    setError(null);
    startTransition(async () => {
      const result = await changeAppointmentStatus(appointment.id, status);
      if (!result.ok) setError(result.message ?? "No se pudo cambiar el estado.");
      router.refresh();
    });
  };

  return (
    <div className="mt-3">
      <div className="flex flex-wrap gap-2">
        {appointment.allowedStatuses.map((status) => (
          <button
            key={status}
            type="button"
            disabled={pending}
            onClick={() => change(status)}
            className={status === "CANCELED" ? ui.btnOutline : ui.btnPrimary}
          >
            {actionLabels[status]}
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

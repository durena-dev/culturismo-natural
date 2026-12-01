import { z } from "zod";
import { integerField, labeledOptionalText } from "./common";
import { parseCostaRicaDateTime } from "../dates";

// Citas (RF-27, RF-28). Actividad P17-3.
// RF-27: la cita se crea con fecha futura y nace "programada". Duración por defecto 30 min;
// máximo propuesto en la ficha, 240 min. Los tipos de AppointmentType son propuestos
// (pregunta abierta 3). No se validan choques de horario (no lo pide RF-27).

export const APPOINTMENT_TYPES = ["TRAINING", "NUTRITION", "FOLLOW_UP"] as const;
export const APPOINTMENT_STATUSES = ["SCHEDULED", "CONFIRMED", "CANCELED", "COMPLETED"] as const;
export type AppointmentStatusValue = (typeof APPOINTMENT_STATUSES)[number];

export const appointmentSchema = z.object({
  startsAt: z
    .string({ error: "Elige la fecha y la hora" })
    .trim()
    .transform((text, ctx) => {
      if (text === "") {
        ctx.addIssue({ code: "custom", message: "Elige la fecha y la hora" });
        return z.NEVER;
      }
      const date = parseCostaRicaDateTime(text);
      if (!date) {
        ctx.addIssue({ code: "custom", message: "Elige una fecha y una hora válidas" });
        return z.NEVER;
      }
      if (date.getTime() <= Date.now()) {
        ctx.addIssue({ code: "custom", message: "La cita tiene que ser en el futuro" });
        return z.NEVER;
      }
      return date;
    }),
  durationMinutes: integerField({ label: "la duración en minutos", min: 1, max: 240, optional: true }).transform((value) => value ?? 30),
  type: z.enum(APPOINTMENT_TYPES, { error: "Elige el tipo de cita" }),
  notes: labeledOptionalText("las notas", 500),
});

export const statusSchema = z.object({
  status: z.enum(APPOINTMENT_STATUSES, { error: "Elige un estado válido" }),
});

// Transiciones válidas (decididas el 1/12/2026, docs/casos-de-uso.md, RF-28): desde cada
// estado, a cuáles se puede pasar y quién puede hacerlo. Cancelada y completada son finales.
// COMPLETED además exige que la hora de la cita ya haya pasado.
export const TRANSITIONS: Record<AppointmentStatusValue, Partial<Record<AppointmentStatusValue, ("CLIENT" | "PROFESSIONAL")[]>>> = {
  SCHEDULED: { CONFIRMED: ["CLIENT"], CANCELED: ["CLIENT", "PROFESSIONAL"] },
  CONFIRMED: { CANCELED: ["CLIENT", "PROFESSIONAL"], COMPLETED: ["PROFESSIONAL"] },
  CANCELED: {},
  COMPLETED: {},
};

export const statusLabels: Record<AppointmentStatusValue, string> = {
  SCHEDULED: "Programada",
  CONFIRMED: "Confirmada",
  CANCELED: "Cancelada",
  COMPLETED: "Completada",
};

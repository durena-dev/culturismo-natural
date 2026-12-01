// Citas (RF-27, RF-28). Tipos, textos y formatos compartidos.
// Archivo sin dependencias del servidor: lo importan Server Components y formularios.

import type { AppointmentStatus } from "@/components/status-pill";

export type AppointmentType = "TRAINING" | "NUTRITION" | "FOLLOW_UP";

export type Appointment = {
  id: string;
  startsAt: string;
  durationMinutes: number;
  type: AppointmentType;
  status: AppointmentStatus;
  notes: string | null;
  other: { id: string; fullName: string; role: string };
  allowedStatuses: AppointmentStatus[];
};

// Tipos propuestos (pregunta abierta 3).
export const appointmentTypeLabels: Record<AppointmentType, string> = {
  TRAINING: "Entrenamiento",
  NUTRITION: "Nutrición",
  FOLLOW_UP: "Seguimiento",
};

// Texto de cada botón según el estado al que lleva.
export const actionLabels: Record<AppointmentStatus, string> = {
  SCHEDULED: "Programar",
  CONFIRMED: "Confirmar",
  CANCELED: "Cancelar",
  COMPLETED: "Marcar completada",
};

const dateTime = new Intl.DateTimeFormat("es-CR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "America/Costa_Rica",
});

// "martes, 2 de diciembre, 2:13 p. m." en hora de Costa Rica.
export function formatAppointment(iso: string) {
  return dateTime.format(new Date(iso));
}

// "AAAA-MM-DDTHH:mm" de ahora en Costa Rica (mínimo del <input type="datetime-local">).
export function nowInCostaRicaLocal(now = new Date()) {
  return new Date(now.getTime() - 6 * 3600000).toISOString().slice(0, 16);
}

// Comparaciones con la hora actual, fuera de los componentes (React pide que el dibujo no
// llame a Date.now() directamente). Se usan en Server Components, que se dibujan una vez.
const isUpcoming = (a: Appointment, now: number) => new Date(a.startsAt).getTime() >= now;

// Agenda: próximas o con algo pendiente (por ejemplo, una confirmada que ya pasó y falta
// marcar completada) y anteriores, de la más reciente a la más vieja.
export function splitAppointments(all: Appointment[], now = Date.now()) {
  const upcoming = all.filter((a) => isUpcoming(a, now) || a.allowedStatuses.length > 0);
  const past = all.filter((a) => !upcoming.includes(a)).reverse();
  return { upcoming, past };
}

// La próxima cita activa (ni cancelada ni completada).
export function nextAppointment(all: Appointment[], now = Date.now()) {
  return all.find((a) => isUpcoming(a, now) && a.status !== "CANCELED" && a.status !== "COMPLETED");
}

// Próximas citas no canceladas con una persona.
export function upcomingWith(all: Appointment[], otherId: string, now = Date.now()) {
  return all.filter((a) => a.other.id === otherId && isUpcoming(a, now) && a.status !== "CANCELED");
}

// Check-ins semanales (RF-23 a RF-25). Tipos y textos compartidos.
// Archivo sin dependencias del servidor: lo importan Server Components y formularios.

export type CheckInComment = {
  id: string;
  body: string;
  authorName: string;
  authorRole: "COACH" | "NUTRITIONIST" | string;
  createdAt: string;
};

export type CheckInPhoto = { id: string; angle: string | null; createdAt: string };

// Ángulos de las fotos (P16-3).
export const photoAngleLabels: Record<string, string> = { frente: "Frente", lado: "Lado", espalda: "Espalda" };

export type CheckIn = {
  id: string;
  weekStart: string; // lunes, "AAAA-MM-DD"
  weightKg: number | null;
  waistCm: number | null;
  sleepHours: number | null;
  avgDailySteps: number | null;
  adherence: number | null;
  mood: number | null;
  notes: string | null;
  status: "SUBMITTED" | "REVIEWED";
  submittedAt: string;
  reviewedAt: string | null;
  comments: CheckInComment[];
  photos: CheckInPhoto[];
  client?: { id: string; fullName: string };
};

// Ánimo de 1 a 5 (RF-23): el número va con texto, no solo como escala.
export const moodLabels: Record<number, string> = {
  1: "Muy mal",
  2: "Mal",
  3: "Regular",
  4: "Bien",
  5: "Muy bien",
};

export const roleLabels: Record<string, string> = { COACH: "Coach", NUTRITIONIST: "Nutricionista" };

const weekFormat = new Intl.DateTimeFormat("es-CR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

// "Semana del 30 de noviembre de 2026".
export function weekLabel(weekStart: string) {
  return `Semana del ${weekFormat.format(new Date(`${weekStart}T00:00:00Z`))}`;
}

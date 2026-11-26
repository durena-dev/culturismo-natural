// Niveles de experiencia del perfil del cliente (RF-11).
// Archivo sin dependencias del servidor: lo importan tanto Server Components como el
// formulario ("use client"). No debe importar "@/lib/api" (usa Clerk del lado del servidor).

export type ExperienceLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";

// La base guarda el código; la interfaz muestra el texto en español.
// Mismos valores que EXPERIENCE_LEVELS en apps/api/src/schemas/client-profile.ts.
export const experienceLabels: Record<ExperienceLevel, string> = {
  BEGINNER: "Principiante (menos de 1 año)",
  INTERMEDIATE: "Intermedio (1 a 3 años)",
  ADVANCED: "Avanzado (más de 3 años)",
};

export function experienceLabel(level: string | null) {
  if (!level) return "—";
  return experienceLabels[level as ExperienceLevel] ?? level;
}

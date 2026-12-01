// Comidas consumidas y cumplimiento (RF-20, RF-21). Tipos compartidos.
// Archivo sin dependencias del servidor: lo importan Server Components y el formulario.

import type { MealType } from "@/lib/meal-plan";

export type Totals = { calories: number; proteinG: number; carbsG: number; fatG: number };

export type MealLog = {
  id: string;
  loggedOn: string; // "AAAA-MM-DD"
  mealType: MealType;
  description: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
};

// Porcentajes de la meta; null si no hay meta (o si la meta de ese macro es 0).
export type Compliance = {
  calories: number;
  proteinG: number | null;
  carbsG: number | null;
  fatG: number | null;
} | null;

export type DaySummary = { date: string; meals: MealLog[]; totals: Totals; compliance: Compliance };

// Respuesta de GET /client/meals y GET /professional/clients/:id/meals.
export type MealsSummary = { desde: string; hasta: string; target: Totals | null; days: DaySummary[] };

export const MEAL_LOG_LIMITS = { description: 200 };

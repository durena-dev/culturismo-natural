// Plan alimenticio (RF-18, RF-19). Tipos, textos y cálculos compartidos.
// Archivo sin dependencias del servidor: lo importan Server Components y el formulario.

export type MealType = "BREAKFAST" | "LUNCH" | "DINNER" | "SNACK";

// La base guarda el código; la interfaz muestra el texto en español (RF-18).
export const mealTypeLabels: Record<MealType, string> = {
  BREAKFAST: "Desayuno",
  LUNCH: "Almuerzo",
  DINNER: "Cena",
  SNACK: "Merienda",
};

export const dayLabels = ["", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

export type Food = {
  id: string;
  name: string;
  servingSize: number;
  servingUnit: string; // g, ml, unidad
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
};

export type Totals = { calories: number; proteinG: number; carbsG: number; fatG: number };

// Plan vigente tal como lo devuelve la API (P12-2), con los totales ya calculados.
export type MealPlan = {
  id: string;
  title: string;
  notes: string | null;
  nutritionistName: string;
  createdAt: string;
  days: {
    id: string;
    dayNumber: number;
    name: string | null;
    totals: Totals;
    meals: {
      id: string;
      mealType: MealType;
      position: number;
      notes: string | null;
      totals: Totals;
      items: { id: string; food: Food; quantity: number; notes: string | null; totals: Totals }[];
    }[];
  }[];
};

// "100 g", "100 ml", "1 unidad".
export function formatServing(food: Pick<Food, "servingSize" | "servingUnit">) {
  const size = String(food.servingSize).replace(".", ",");
  return `${size} ${food.servingUnit}`;
}

// Nombre del día: "Lunes" o el que puso el nutricionista. Un plan de 1 día vale para todos.
export function dayTitle(day: { dayNumber: number; name: string | null }, totalDays: number) {
  if (totalDays === 1) return day.name ?? "Todos los días";
  return day.name ?? dayLabels[day.dayNumber] ?? `Día ${day.dayNumber}`;
}

// Lo que el nutricionista edita en el formulario. "key" solo sirve a React.
export type ItemDraft = { key: string; foodId: string; quantity: string; notes: string };
export type MealDraft = { key: string; mealType: MealType; notes: string; items: ItemDraft[] };
export type DayDraft = { key: string; dayNumber: number; name: string; meals: MealDraft[] };
export type MealPlanDraft = { title: string; notes: string; days: DayDraft[] };

// "1,5" → 1.5 para los totales en vivo del formulario (los que valen son los de la API).
export function parseQuantity(text: string) {
  const value = Number(text.replace(/\./g, "").replace(",", "."));
  return Number.isFinite(value) && value > 0 ? value : 0;
}

export function totalsOf(items: { food: Food | undefined; quantity: number }[]): Totals {
  return items.reduce<Totals>(
    (sum, { food, quantity }) =>
      food
        ? {
            calories: sum.calories + food.calories * quantity,
            proteinG: sum.proteinG + food.proteinG * quantity,
            carbsG: sum.carbsG + food.carbsG * quantity,
            fatG: sum.fatG + food.fatG * quantity,
          }
        : sum,
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 },
  );
}

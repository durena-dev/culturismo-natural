// Meta diaria de macronutrientes (RF-17, RF-19). Tipos y cálculos compartidos.
// Archivo sin dependencias del servidor: lo importan Server Components y formularios.

export type MacroTarget = {
  id: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  nutritionistName: string;
  createdAt: string;
};

// Calorías que aportan los macros: 4 por gramo de proteína y de carbohidrato, 9 por gramo de grasa.
export function caloriesFromMacros(proteinG: number, carbsG: number, fatG: number) {
  return Math.round(4 * proteinG + 4 * carbsG + 9 * fatG);
}

// Aviso de coherencia (propuesta de la ficha P12-1, aplicada el 1/12/2026): no bloquea, solo
// avisa si las calorías de los macros se alejan más de un 10 % de la meta de calorías.
export function macroCoherence(target: Pick<MacroTarget, "calories" | "proteinG" | "carbsG" | "fatG">) {
  const fromMacros = caloriesFromMacros(target.proteinG, target.carbsG, target.fatG);
  const differs = Math.abs(fromMacros - target.calories) > target.calories * 0.1;
  return { fromMacros, differs };
}

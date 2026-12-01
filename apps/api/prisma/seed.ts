// Carga inicial de los catálogos Exercise (P7) y Food (P11). Uso (desde la raíz): pnpm db:seed
// Se puede correr las veces que haga falta: upsert por "name" (único), como un MERGE de SQL Server.
// Si un registro ya existe, se actualizan sus datos; no se borra nada.
import { prisma } from "../src/db";

type ExerciseSeed = { name: string; muscleGroup: string; equipment: string };

// Lista aprobada el 9/11/2026 (30 ejercicios).
const exercises: ExerciseSeed[] = [
  // Pecho
  { name: "Press de banca", muscleGroup: "Pecho", equipment: "Barra" },
  { name: "Press inclinado con mancuernas", muscleGroup: "Pecho", equipment: "Mancuernas" },
  { name: "Aperturas en polea", muscleGroup: "Pecho", equipment: "Polea" },
  { name: "Fondos en paralelas", muscleGroup: "Pecho", equipment: "Peso corporal" },
  // Espalda
  { name: "Dominadas", muscleGroup: "Espalda", equipment: "Peso corporal" },
  { name: "Jalón al pecho", muscleGroup: "Espalda", equipment: "Polea" },
  { name: "Remo con barra", muscleGroup: "Espalda", equipment: "Barra" },
  { name: "Remo con mancuerna a una mano", muscleGroup: "Espalda", equipment: "Mancuernas" },
  { name: "Remo sentado en polea", muscleGroup: "Espalda", equipment: "Polea" },
  { name: "Peso muerto", muscleGroup: "Espalda", equipment: "Barra" },
  // Hombro
  { name: "Press militar", muscleGroup: "Hombro", equipment: "Barra" },
  { name: "Press de hombro con mancuernas", muscleGroup: "Hombro", equipment: "Mancuernas" },
  { name: "Elevaciones laterales", muscleGroup: "Hombro", equipment: "Mancuernas" },
  { name: "Face pull", muscleGroup: "Hombro", equipment: "Polea" },
  // Bíceps
  { name: "Curl con barra", muscleGroup: "Bíceps", equipment: "Barra" },
  { name: "Curl martillo", muscleGroup: "Bíceps", equipment: "Mancuernas" },
  { name: "Curl en polea", muscleGroup: "Bíceps", equipment: "Polea" },
  // Tríceps
  { name: "Extensión de tríceps en polea", muscleGroup: "Tríceps", equipment: "Polea" },
  { name: "Press francés", muscleGroup: "Tríceps", equipment: "Barra Z" },
  { name: "Extensión de tríceps sobre la cabeza", muscleGroup: "Tríceps", equipment: "Mancuerna" },
  // Piernas
  { name: "Sentadilla trasera", muscleGroup: "Piernas", equipment: "Barra" },
  { name: "Prensa de piernas", muscleGroup: "Piernas", equipment: "Máquina" },
  { name: "Peso muerto rumano", muscleGroup: "Piernas", equipment: "Barra" },
  { name: "Zancadas", muscleGroup: "Piernas", equipment: "Mancuernas" },
  { name: "Extensión de cuádriceps", muscleGroup: "Piernas", equipment: "Máquina" },
  { name: "Curl femoral", muscleGroup: "Piernas", equipment: "Máquina" },
  { name: "Hip thrust", muscleGroup: "Piernas", equipment: "Barra" },
  { name: "Elevación de talones de pie", muscleGroup: "Piernas", equipment: "Máquina" },
  // Core
  { name: "Plancha", muscleGroup: "Core", equipment: "Peso corporal" },
  { name: "Elevación de piernas colgado", muscleGroup: "Core", equipment: "Peso corporal" },
];

type FoodSeed = {
  name: string;
  servingSize: number;
  servingUnit: "g" | "ml" | "unidad";
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
};

// Catálogo Food (P11-1). Decisión del 1/12/2026: porción de referencia de 100 g (sólidos) o
// 100 ml (líquidos), y 1 unidad cuando así se mide en la práctica (huevo, tortilla).
// Fuente de los valores: USDA FoodData Central (SR Legacy), por porción de referencia y con
// 2 decimales. Los líquidos se pasaron de 100 g a 100 ml con su densidad (leche 1,03 g/ml;
// aceite 0,91 g/ml); el huevo es uno grande (50 g) y la tortilla una de 26 g. Los alimentos que
// se comen cocidos llevan su estado en el nombre. La nutricionista puede reemplazarlos por los
// de la tabla del INCAP: basta cambiar los valores y volver a correr pnpm db:seed.
const foods: FoodSeed[] = [
  // Proteínas
  { name: "Pechuga de pollo sin piel, cocida", servingSize: 100, servingUnit: "g", calories: 165, proteinG: 31.02, carbsG: 0, fatG: 3.57 },
  { name: "Muslo de pollo sin piel, cocido", servingSize: 100, servingUnit: "g", calories: 209, proteinG: 25.94, carbsG: 0, fatG: 10.88 },
  { name: "Carne molida de res 90 % magra, cocida", servingSize: 100, servingUnit: "g", calories: 217, proteinG: 26.11, carbsG: 0, fatG: 11.73 },
  { name: "Lomo de cerdo, cocido", servingSize: 100, servingUnit: "g", calories: 143, proteinG: 26.17, carbsG: 0, fatG: 3.51 },
  { name: "Tilapia, cocida", servingSize: 100, servingUnit: "g", calories: 128, proteinG: 26.15, carbsG: 0, fatG: 2.65 },
  { name: "Salmón, cocido", servingSize: 100, servingUnit: "g", calories: 206, proteinG: 22.1, carbsG: 0, fatG: 12.35 },
  { name: "Atún en agua, escurrido", servingSize: 100, servingUnit: "g", calories: 116, proteinG: 25.51, carbsG: 0, fatG: 0.82 },
  { name: "Camarón, cocido", servingSize: 100, servingUnit: "g", calories: 99, proteinG: 23.98, carbsG: 0.2, fatG: 0.28 },
  { name: "Huevo entero", servingSize: 1, servingUnit: "unidad", calories: 71.5, proteinG: 6.28, carbsG: 0.36, fatG: 4.76 },
  { name: "Clara de huevo", servingSize: 100, servingUnit: "g", calories: 52, proteinG: 10.9, carbsG: 0.73, fatG: 0.17 },
  // Lácteos
  { name: "Leche descremada", servingSize: 100, servingUnit: "ml", calories: 35.02, proteinG: 3.47, carbsG: 5.11, fatG: 0.08 },
  { name: "Leche entera", servingSize: 100, servingUnit: "ml", calories: 62.83, proteinG: 3.24, carbsG: 4.94, fatG: 3.35 },
  { name: "Yogur griego natural descremado", servingSize: 100, servingUnit: "g", calories: 59, proteinG: 10.19, carbsG: 3.6, fatG: 0.39 },
  { name: "Queso cottage 2 % de grasa", servingSize: 100, servingUnit: "g", calories: 81, proteinG: 10.45, carbsG: 4.76, fatG: 2.27 },
  { name: "Queso fresco", servingSize: 100, servingUnit: "g", calories: 299, proteinG: 18.09, carbsG: 2.98, fatG: 23.82 },
  // Cereales, tubérculos y harinas
  { name: "Arroz blanco, cocido", servingSize: 100, servingUnit: "g", calories: 130, proteinG: 2.69, carbsG: 28.17, fatG: 0.28 },
  { name: "Arroz integral, cocido", servingSize: 100, servingUnit: "g", calories: 123, proteinG: 2.74, carbsG: 25.58, fatG: 0.97 },
  { name: "Avena en hojuelas, cruda", servingSize: 100, servingUnit: "g", calories: 379, proteinG: 13.15, carbsG: 67.7, fatG: 6.52 },
  { name: "Pan blanco", servingSize: 100, servingUnit: "g", calories: 266, proteinG: 7.64, carbsG: 50.61, fatG: 3.29 },
  { name: "Pan integral", servingSize: 100, servingUnit: "g", calories: 252, proteinG: 12.45, carbsG: 42.71, fatG: 3.5 },
  { name: "Tortilla de maíz", servingSize: 1, servingUnit: "unidad", calories: 56.68, proteinG: 1.48, carbsG: 11.6, fatG: 0.74 },
  { name: "Pasta, cocida", servingSize: 100, servingUnit: "g", calories: 158, proteinG: 5.8, carbsG: 30.86, fatG: 0.93 },
  { name: "Papa hervida", servingSize: 100, servingUnit: "g", calories: 86, proteinG: 1.71, carbsG: 20.01, fatG: 0.1 },
  { name: "Camote, cocido", servingSize: 100, servingUnit: "g", calories: 90, proteinG: 2.01, carbsG: 20.71, fatG: 0.15 },
  { name: "Plátano maduro, cocido", servingSize: 100, servingUnit: "g", calories: 116, proteinG: 0.79, carbsG: 31.15, fatG: 0.18 },
  // Leguminosas (cocidas)
  { name: "Frijoles negros, cocidos", servingSize: 100, servingUnit: "g", calories: 132, proteinG: 8.86, carbsG: 23.71, fatG: 0.54 },
  { name: "Frijoles rojos, cocidos", servingSize: 100, servingUnit: "g", calories: 127, proteinG: 8.67, carbsG: 22.8, fatG: 0.5 },
  { name: "Lentejas, cocidas", servingSize: 100, servingUnit: "g", calories: 116, proteinG: 9.02, carbsG: 20.13, fatG: 0.38 },
  { name: "Garbanzos, cocidos", servingSize: 100, servingUnit: "g", calories: 164, proteinG: 8.86, carbsG: 27.42, fatG: 2.59 },
  // Frutas
  { name: "Banano", servingSize: 100, servingUnit: "g", calories: 89, proteinG: 1.09, carbsG: 22.84, fatG: 0.33 },
  { name: "Manzana", servingSize: 100, servingUnit: "g", calories: 52, proteinG: 0.26, carbsG: 13.81, fatG: 0.17 },
  { name: "Papaya", servingSize: 100, servingUnit: "g", calories: 43, proteinG: 0.47, carbsG: 10.82, fatG: 0.26 },
  { name: "Piña", servingSize: 100, servingUnit: "g", calories: 50, proteinG: 0.54, carbsG: 13.12, fatG: 0.12 },
  { name: "Mango", servingSize: 100, servingUnit: "g", calories: 60, proteinG: 0.82, carbsG: 14.98, fatG: 0.38 },
  { name: "Fresas", servingSize: 100, servingUnit: "g", calories: 32, proteinG: 0.67, carbsG: 7.68, fatG: 0.3 },
  { name: "Naranja", servingSize: 100, servingUnit: "g", calories: 47, proteinG: 0.94, carbsG: 11.75, fatG: 0.12 },
  { name: "Sandía", servingSize: 100, servingUnit: "g", calories: 30, proteinG: 0.61, carbsG: 7.55, fatG: 0.15 },
  // Verduras
  { name: "Brócoli, cocido", servingSize: 100, servingUnit: "g", calories: 35, proteinG: 2.38, carbsG: 7.18, fatG: 0.41 },
  { name: "Espinaca", servingSize: 100, servingUnit: "g", calories: 23, proteinG: 2.86, carbsG: 3.63, fatG: 0.39 },
  { name: "Lechuga romana", servingSize: 100, servingUnit: "g", calories: 17, proteinG: 1.23, carbsG: 3.29, fatG: 0.3 },
  { name: "Tomate", servingSize: 100, servingUnit: "g", calories: 18, proteinG: 0.88, carbsG: 3.89, fatG: 0.2 },
  { name: "Zanahoria", servingSize: 100, servingUnit: "g", calories: 41, proteinG: 0.93, carbsG: 9.58, fatG: 0.24 },
  { name: "Pepino", servingSize: 100, servingUnit: "g", calories: 15, proteinG: 0.65, carbsG: 3.63, fatG: 0.11 },
  { name: "Chayote, cocido", servingSize: 100, servingUnit: "g", calories: 24, proteinG: 0.62, carbsG: 5.09, fatG: 0.48 },
  // Grasas
  { name: "Aguacate", servingSize: 100, servingUnit: "g", calories: 160, proteinG: 2, carbsG: 8.53, fatG: 14.66 },
  { name: "Aceite de oliva", servingSize: 100, servingUnit: "ml", calories: 804.44, proteinG: 0, carbsG: 0, fatG: 91 },
  { name: "Maní tostado", servingSize: 100, servingUnit: "g", calories: 585, proteinG: 24.35, carbsG: 21.26, fatG: 49.66 },
  { name: "Mantequilla de maní", servingSize: 100, servingUnit: "g", calories: 588, proteinG: 25.09, carbsG: 19.56, fatG: 50.39 },
  { name: "Almendras", servingSize: 100, servingUnit: "g", calories: 579, proteinG: 21.15, carbsG: 21.55, fatG: 49.93 },
];

async function main() {
  for (const { name, muscleGroup, equipment } of exercises) {
    await prisma.exercise.upsert({
      where: { name },
      create: { name, muscleGroup, equipment },
      update: { muscleGroup, equipment },
    });
  }
  const total = await prisma.exercise.count();
  console.log(`Catálogo Exercise listo: ${exercises.length} ejercicios cargados, ${total} en la tabla.`);

  for (const { name, ...values } of foods) {
    await prisma.food.upsert({ where: { name }, create: { name, ...values }, update: values });
  }
  const foodTotal = await prisma.food.count();
  console.log(`Catálogo Food listo: ${foods.length} alimentos cargados, ${foodTotal} en la tabla.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

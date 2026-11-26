// Carga inicial del catálogo Exercise (P7). Uso (desde la raíz): pnpm db:seed
// Se puede correr las veces que haga falta: upsert por "name" (único), como un MERGE de SQL Server.
// Si un ejercicio ya existe, se actualizan su grupo muscular y su equipo; no se borra nada.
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
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

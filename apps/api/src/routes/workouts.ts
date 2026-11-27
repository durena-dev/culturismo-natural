import { Router, type Response } from "express";
import { prisma } from "../db";
import { requireRole } from "../auth";
import { requireAssignedClient } from "../access";
import { requireActiveSubscription } from "../subscription";
import { fromDbDate, toDbDate } from "../dates";
import { historyQuerySchema, workoutSchema, type WorkoutInput } from "../schemas/workout";

// Registro e historial de entrenamientos (RF-15, RF-16). Actividad P10-1: solo API.
// - El cliente registra una sesión con sus series (exige suscripción activa: regla de P6).
// - El cliente consulta su historial; el coach, el de sus clientes asignados.
// No se editan ni se borran registros (RF-15 no lo pide).

type Issue = { path: string; message: string };

function invalid(res: Response, issues: Issue[]) {
  res.status(400).json({ error: "Datos inválidos", issues });
}

const zodIssues = (issues: { path: PropertyKey[]; message: string }[]): Issue[] =>
  issues.map((issue) => ({ path: issue.path.map(String).join("."), message: issue.message }));

// Comprobaciones contra la base que Zod no puede hacer: que los ejercicios existan y que el
// día del plan sea de este cliente (nunca se confía en un id del navegador sin ver de quién es).
async function checkReferences(clientId: string, workout: WorkoutInput): Promise<Issue[]> {
  const issues: Issue[] = [];
  if (workout.trainingDayId) {
    const day = await prisma.trainingDay.findFirst({
      where: { id: workout.trainingDayId, plan: { clientId } },
      select: { id: true },
    });
    if (!day) issues.push({ path: "trainingDayId", message: "Elige un día de tu plan" });
  }
  const ids = [...new Set(workout.sets.map((set) => set.exerciseId))];
  const found = await prisma.exercise.findMany({ where: { id: { in: ids } }, select: { id: true } });
  const known = new Set(found.map((exercise) => exercise.id));
  workout.sets.forEach((set, index) => {
    if (!known.has(set.exerciseId)) {
      issues.push({ path: `sets.${index}.exerciseId`, message: "Elige un ejercicio de la lista" });
    }
  });
  return issues;
}

// Historial de un cliente en un rango de fechas, del más reciente al más antiguo.
// Las series se ordenan por ejercicio (nombre) y número de serie.
async function findWorkouts(clientId: string, desde: string, hasta: string) {
  const logs = await prisma.workoutLog.findMany({
    where: { clientId, performedOn: { gte: toDbDate(desde), lte: toDbDate(hasta) } },
    orderBy: [{ performedOn: "desc" }, { createdAt: "desc" }],
    include: {
      trainingDay: { select: { id: true, name: true } },
      sets: {
        orderBy: [{ exercise: { name: "asc" } }, { setNumber: "asc" }],
        include: { exercise: { select: { name: true, muscleGroup: true } } },
      },
    },
  });
  return logs.map((log) => ({
    id: log.id,
    performedOn: fromDbDate(log.performedOn),
    trainingDay: log.trainingDay,
    notes: log.notes,
    createdAt: log.createdAt,
    sets: log.sets.map((set) => ({
      id: set.id,
      exerciseId: set.exerciseId,
      exerciseName: set.exercise.name,
      muscleGroup: set.exercise.muscleGroup,
      setNumber: set.setNumber,
      reps: set.reps,
      // Prisma devuelve numeric como Decimal (como decimal en C#); en JSON va como número.
      weightKg: Number(set.weightKg),
      notes: set.notes,
    })),
  }));
}

// Responde el historial del rango pedido (o las últimas 4 semanas) con el rango usado.
async function sendHistory(clientId: string, query: unknown, res: Response) {
  const range = historyQuerySchema.safeParse(query);
  if (!range.success) {
    invalid(res, zodIssues(range.error.issues));
    return;
  }
  const { desde, hasta } = range.data;
  res.json({ desde, hasta, workouts: await findWorkouts(clientId, desde, hasta) });
}

// ---------------------------------------------------------------------------------------
// Cliente: /client/workouts. El cliente se identifica con req.profile.
export const clientWorkoutsRouter = Router();
clientWorkoutsRouter.use(requireRole("CLIENT"));

clientWorkoutsRouter.get("/", async (req, res) => {
  await sendHistory(req.profile!.id, req.query, res);
});

clientWorkoutsRouter.post("/", requireActiveSubscription, async (req, res) => {
  const parsed = workoutSchema.safeParse(req.body);
  if (!parsed.success) {
    invalid(res, zodIssues(parsed.error.issues));
    return;
  }
  const workout = parsed.data;
  const clientId = req.profile!.id;
  const problems = await checkReferences(clientId, workout);
  if (problems.length > 0) {
    invalid(res, problems);
    return;
  }

  // Número de serie por ejercicio, en el orden en que llegan (1, 2, 3...).
  const counters = new Map<string, number>();
  const sets = workout.sets.map((set) => {
    const setNumber = (counters.get(set.exerciseId) ?? 0) + 1;
    counters.set(set.exerciseId, setNumber);
    return { exerciseId: set.exerciseId, setNumber, reps: set.reps, weightKg: set.weightKg, notes: set.notes };
  });

  // Una sola sentencia con sus series (create anidado): si falla una serie, no se guarda nada.
  const created = await prisma.workoutLog.create({
    data: {
      clientId,
      trainingDayId: workout.trainingDayId,
      performedOn: toDbDate(workout.performedOn),
      notes: workout.notes,
      sets: { create: sets },
    },
    select: { id: true, performedOn: true },
  });
  const day = fromDbDate(created.performedOn);
  const [saved] = (await findWorkouts(clientId, day, day)).filter((log) => log.id === created.id);
  res.status(201).json(saved);
});

// ---------------------------------------------------------------------------------------
// Coach: /professional/clients/:clientId/workouts (RF-16). Solo sus clientes asignados.
export const coachWorkoutsRouter = Router({ mergeParams: true });
coachWorkoutsRouter.use(requireRole("COACH"), requireAssignedClient);

coachWorkoutsRouter.get("/", async (req, res) => {
  await sendHistory(res.locals.clientId, req.query, res);
});

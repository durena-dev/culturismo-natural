import { Router, type NextFunction, type Request, type Response } from "express";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../db";
import { requireRole } from "../auth";
import { hasActiveAssignment } from "../access";
import { trainingPlanSchema, type TrainingPlanInput } from "../schemas/training-plan";

// Plan de entrenamiento (RF-13, RF-14). Actividad P9-1: solo API.
// - El coach guarda un plan nuevo para un cliente suyo; el anterior queda inactivo (no se edita).
// - Cliente y coach consultan el plan activo.
// Si el coach deja de estar asignado, el plan sigue activo para el cliente hasta que el
// nuevo coach arme otro (decisión del 26/11/2026).

// El plan activo con sus días y ejercicios en orden (como un Include/ThenInclude de EF).
async function findActivePlan(clientId: string) {
  return prisma.trainingPlan.findFirst({
    where: { clientId, isActive: true },
    include: {
      coach: { select: { fullName: true } },
      days: {
        orderBy: { position: "asc" },
        include: {
          exercises: {
            orderBy: { position: "asc" },
            include: { exercise: true },
          },
        },
      },
    },
  });
}

type ActivePlan = NonNullable<Awaited<ReturnType<typeof findActivePlan>>>;

// Lo que ve la web: sin ids internos de la base que no necesita, con el ejercicio ya resuelto.
function toTrainingPlanDto(plan: ActivePlan) {
  return {
    id: plan.id,
    title: plan.title,
    notes: plan.notes,
    coachName: plan.coach.fullName,
    createdAt: plan.createdAt,
    days: plan.days.map((day) => ({
      id: day.id,
      position: day.position,
      name: day.name,
      notes: day.notes,
      exercises: day.exercises.map((item) => ({
        id: item.id,
        position: item.position,
        exerciseId: item.exerciseId,
        exerciseName: item.exercise.name,
        muscleGroup: item.exercise.muscleGroup,
        sets: item.sets,
        reps: item.reps,
        rir: item.rir,
        restSeconds: item.restSeconds,
        tempo: item.tempo,
        notes: item.notes,
      })),
    })),
  };
}

// Errores con su ruta dentro del plan ("days.0.exercises.1.reps"), para que la web los
// muestre junto al campo. flattenError no sirve aquí porque el plan tiene listas anidadas.
type Issue = { path: string; message: string };

function invalid(res: Response, issues: Issue[]) {
  res.status(400).json({ error: "Datos inválidos", issues });
}

// Los ejercicios deben existir en el catálogo (la llave foránea lo exige; aquí damos un
// mensaje claro en vez de un error 500).
async function unknownExercises(plan: TrainingPlanInput): Promise<Issue[]> {
  const ids = [...new Set(plan.days.flatMap((day) => day.exercises.map((e) => e.exerciseId)))];
  const found = await prisma.exercise.findMany({
    where: { id: { in: ids } },
    select: { id: true },
  });
  const known = new Set(found.map((exercise) => exercise.id));
  return plan.days.flatMap((day, d) =>
    day.exercises.flatMap((item, e) =>
      known.has(item.exerciseId)
        ? []
        : [{ path: `days.${d}.exercises.${e}.exerciseId`, message: "Elige un ejercicio de la lista" }],
    ),
  );
}

// ---------------------------------------------------------------------------------------
// Catálogo de ejercicios: cualquier rol con sesión (el coach lo usa para armar el plan).
export const exercisesRouter = Router();
exercisesRouter.use(requireRole());

exercisesRouter.get("/", async (_req, res) => {
  const exercises = await prisma.exercise.findMany({
    orderBy: [{ muscleGroup: "asc" }, { name: "asc" }],
  });
  res.json(exercises);
});

// ---------------------------------------------------------------------------------------
// Coach: /professional/clients/:clientId/training-plan
// mergeParams: el router hijo ve :clientId, que se define en la ruta donde se monta.
export const coachTrainingPlanRouter = Router({ mergeParams: true });
coachTrainingPlanRouter.use(requireRole("COACH"));

// Solo sus clientes asignados (RF-06, RNF-02). 403 también si el id no es un uuid válido.
async function requireAssignedClient(req: Request, res: Response, next: NextFunction) {
  const clientId = z.uuid().safeParse(req.params.clientId);
  if (!clientId.success || !(await hasActiveAssignment(req.profile!.id, clientId.data))) {
    res.status(403).json({ error: "Acceso denegado" });
    return;
  }
  res.locals.clientId = clientId.data;
  next();
}
coachTrainingPlanRouter.use(requireAssignedClient);

coachTrainingPlanRouter.get("/", async (_req, res) => {
  const plan = await findActivePlan(res.locals.clientId);
  res.json(plan ? toTrainingPlanDto(plan) : null);
});

// Guarda un plan nuevo. En una sola transacción: desactiva el activo y crea el nuevo con sus
// días y ejercicios. Si algo falla, no cambia nada (ni se desactiva el anterior).
coachTrainingPlanRouter.post("/", async (req, res) => {
  const parsed = trainingPlanSchema.safeParse(req.body);
  if (!parsed.success) {
    invalid(
      res,
      parsed.error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message })),
    );
    return;
  }
  const plan = parsed.data;
  const missing = await unknownExercises(plan);
  if (missing.length > 0) {
    invalid(res, missing);
    return;
  }

  const clientId: string = res.locals.clientId;
  try {
    const created = await prisma.$transaction(async (tx) => {
      await tx.trainingPlan.updateMany({
        where: { clientId, isActive: true },
        data: { isActive: false },
      });
      return tx.trainingPlan.create({
        data: {
          clientId,
          coachId: req.profile!.id,
          title: plan.title,
          notes: plan.notes,
          days: {
            create: plan.days.map((day, d) => ({
              position: d + 1,
              name: day.name,
              notes: day.notes,
              exercises: {
                create: day.exercises.map((item, e) => ({
                  position: e + 1,
                  exerciseId: item.exerciseId,
                  sets: item.sets,
                  reps: item.reps,
                  rir: item.rir,
                  restSeconds: item.restSeconds,
                  tempo: item.tempo,
                  notes: item.notes,
                })),
              },
            })),
          },
        },
        select: { id: true },
      });
    });
    const saved = await findActivePlan(clientId);
    res.status(201).json(saved && saved.id === created.id ? toTrainingPlanDto(saved) : null);
  } catch (error) {
    // Dos guardados al mismo tiempo: el índice único de "un solo plan activo" frena al segundo.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      res.status(409).json({
        error: "Otro plan se guardó al mismo tiempo para este cliente. Recarga e inténtalo de nuevo.",
      });
      return;
    }
    throw error;
  }
});

// ---------------------------------------------------------------------------------------
// Cliente: /client/training-plan. Solo consulta, así que no exige suscripción activa (P6).
// El cliente se identifica con req.profile, nunca con un id del navegador.
export const clientTrainingPlanRouter = Router();
clientTrainingPlanRouter.use(requireRole("CLIENT"));

clientTrainingPlanRouter.get("/", async (req, res) => {
  const plan = await findActivePlan(req.profile!.id);
  res.json(plan ? toTrainingPlanDto(plan) : null);
});

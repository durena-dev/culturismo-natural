import { Router, type Response } from "express";
import { z } from "zod";
import { prisma } from "../db";
import { requireRole } from "../auth";
import { requireAssignedClient } from "../access";
import { requireActiveSubscription } from "../subscription";
import { fromDbDate, toDbDate } from "../dates";
import { roundTo2 } from "../schemas/common";
import { historyQuerySchema } from "../schemas/dates";
import { mealLogSchema } from "../schemas/meal-log";

// Registro de comidas y cumplimiento (RF-20, RF-21). Actividad P13-1: solo API.
// - El cliente registra lo que comió (exige suscripción activa: regla de P6).
// - Cliente y nutricionista asignado consultan, por día, los registros, los totales y el
//   cumplimiento frente a la meta vigente.
// El cumplimiento no se guarda (modelo de datos, MealLog). Decisiones del 1/12/2026
// (docs/casos-de-uso.md, RF-21): consumido / meta × 100 con 2 decimales, sin tope, frente a la
// meta vigente hoy; sin meta vigente, cumplimiento null ("Sin meta definida").

type Totals = { calories: number; proteinG: number; carbsG: number; fatG: number };

async function activeTarget(clientId: string): Promise<Totals | null> {
  const target = await prisma.macroTarget.findFirst({ where: { clientId, isActive: true } });
  return target
    ? { calories: target.calories, proteinG: Number(target.proteinG), carbsG: Number(target.carbsG), fatG: Number(target.fatG) }
    : null;
}

const percent = (consumed: number, goal: number) => roundTo2((consumed / goal) * 100);

function compliance(totals: Totals, target: Totals | null) {
  if (!target) return null;
  return {
    calories: percent(totals.calories, target.calories),
    // Una meta de 0 g no permite porcentaje: queda null para ese valor.
    proteinG: target.proteinG > 0 ? percent(totals.proteinG, target.proteinG) : null,
    carbsG: target.carbsG > 0 ? percent(totals.carbsG, target.carbsG) : null,
    fatG: target.fatG > 0 ? percent(totals.fatG, target.fatG) : null,
  };
}

// Días con registros en el rango, del más reciente al más antiguo, con totales y cumplimiento.
// Es la consulta "DailyMacroSummary" del modelo de datos, armada en la API.
async function summarize(clientId: string, desde: string, hasta: string) {
  const [logs, target] = await Promise.all([
    prisma.mealLog.findMany({
      where: { clientId, loggedOn: { gte: toDbDate(desde), lte: toDbDate(hasta) } },
      orderBy: [{ loggedOn: "desc" }, { createdAt: "asc" }],
    }),
    activeTarget(clientId),
  ]);
  const days = new Map<string, { date: string; meals: ReturnType<typeof toMealDto>[]; totals: Totals }>();
  for (const log of logs) {
    const meal = toMealDto(log);
    const day = days.get(meal.loggedOn) ?? { date: meal.loggedOn, meals: [], totals: { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 } };
    day.meals.push(meal);
    day.totals = {
      calories: day.totals.calories + meal.calories,
      proteinG: roundTo2(day.totals.proteinG + meal.proteinG),
      carbsG: roundTo2(day.totals.carbsG + meal.carbsG),
      fatG: roundTo2(day.totals.fatG + meal.fatG),
    };
    days.set(meal.loggedOn, day);
  }
  return {
    desde,
    hasta,
    target,
    days: [...days.values()].map((day) => ({ ...day, compliance: compliance(day.totals, target) })),
  };
}

// Prisma devuelve numeric como Decimal (como decimal en C#); en JSON va como número.
function toMealDto(log: {
  id: string;
  loggedOn: Date;
  mealType: string;
  description: string;
  calories: number;
  proteinG: unknown;
  carbsG: unknown;
  fatG: unknown;
  createdAt: Date;
}) {
  return {
    id: log.id,
    loggedOn: fromDbDate(log.loggedOn),
    mealType: log.mealType,
    description: log.description,
    calories: log.calories,
    proteinG: Number(log.proteinG),
    carbsG: Number(log.carbsG),
    fatG: Number(log.fatG),
    createdAt: log.createdAt,
  };
}

async function sendSummary(clientId: string, query: unknown, res: Response) {
  const range = historyQuerySchema.safeParse(query);
  if (!range.success) {
    res.status(400).json({ error: "Datos inválidos", fieldErrors: z.flattenError(range.error).fieldErrors });
    return;
  }
  res.json(await summarize(clientId, range.data.desde, range.data.hasta));
}

// ---------------------------------------------------------------------------------------
// Cliente: /client/meals. El cliente se identifica con req.profile.
export const clientMealsRouter = Router();
clientMealsRouter.use(requireRole("CLIENT"));

clientMealsRouter.get("/", async (req, res) => {
  await sendSummary(req.profile!.id, req.query, res);
});

// Registra una comida y responde con el resumen de ese día (RF-20, paso 4).
clientMealsRouter.post("/", requireActiveSubscription, async (req, res) => {
  const parsed = mealLogSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Datos inválidos", fieldErrors: z.flattenError(parsed.error).fieldErrors });
    return;
  }
  const { loggedOn, ...values } = parsed.data;
  const clientId = req.profile!.id;
  const created = await prisma.mealLog.create({ data: { clientId, loggedOn: toDbDate(loggedOn), ...values } });
  const summary = await summarize(clientId, loggedOn, loggedOn);
  res.status(201).json({ meal: toMealDto(created), day: summary.days[0] ?? null, target: summary.target });
});

// ---------------------------------------------------------------------------------------
// Nutricionista: /professional/clients/:clientId/meals (RF-21). Solo sus clientes asignados.
export const nutritionistMealsRouter = Router({ mergeParams: true });
nutritionistMealsRouter.use(requireRole("NUTRITIONIST"), requireAssignedClient);

nutritionistMealsRouter.get("/", async (req, res) => {
  await sendSummary(res.locals.clientId, req.query, res);
});

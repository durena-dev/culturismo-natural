import { Router, type Response } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../db";
import { requireRole } from "../auth";
import { requireAssignedClient } from "../access";
import { roundTo2 } from "../schemas/common";
import { mealPlanSchema, type MealPlanInput } from "../schemas/meal-plan";

// Plan alimenticio (RF-18, RF-19). Actividad P12-2: solo API.
// - El nutricionista guarda un plan nuevo para un cliente suyo; el anterior queda inactivo.
// - Nutricionista y coach asignados lo consultan; el cliente consulta el suyo.
// Los totales (calorías y macros por comida y por día) se calculan, no se guardan:
// valores del alimento por porción × cantidad de porciones.

type Issue = { path: string; message: string };
const invalid = (res: Response, issues: Issue[]) => res.status(400).json({ error: "Datos inválidos", issues });

type Totals = { calories: number; proteinG: number; carbsG: number; fatG: number };
const zero = (): Totals => ({ calories: 0, proteinG: 0, carbsG: 0, fatG: 0 });
const add = (a: Totals, b: Totals): Totals => ({
  calories: a.calories + b.calories,
  proteinG: a.proteinG + b.proteinG,
  carbsG: a.carbsG + b.carbsG,
  fatG: a.fatG + b.fatG,
});
const round = (t: Totals): Totals => ({
  calories: roundTo2(t.calories),
  proteinG: roundTo2(t.proteinG),
  carbsG: roundTo2(t.carbsG),
  fatG: roundTo2(t.fatG),
});

// Prisma devuelve numeric como Decimal (como decimal en C#); en JSON va como número.
function toFoodDto(food: {
  id: string;
  name: string;
  servingSize: Prisma.Decimal;
  servingUnit: string;
  calories: Prisma.Decimal;
  proteinG: Prisma.Decimal;
  carbsG: Prisma.Decimal;
  fatG: Prisma.Decimal;
}) {
  return {
    id: food.id,
    name: food.name,
    servingSize: Number(food.servingSize),
    servingUnit: food.servingUnit,
    calories: Number(food.calories),
    proteinG: Number(food.proteinG),
    carbsG: Number(food.carbsG),
    fatG: Number(food.fatG),
  };
}

export async function findActivePlan(clientId: string) {
  return prisma.mealPlan.findFirst({
    where: { clientId, isActive: true },
    include: {
      nutritionist: { select: { fullName: true } },
      days: {
        orderBy: { dayNumber: "asc" },
        include: {
          meals: {
            orderBy: { position: "asc" },
            // MealPlanItem no guarda posición: los alimentos de cada comida van por nombre.
            include: { items: { orderBy: { food: { name: "asc" } }, include: { food: true } } },
          },
        },
      },
    },
  });
}

type ActivePlan = NonNullable<Awaited<ReturnType<typeof findActivePlan>>>;

export function toMealPlanDto(plan: ActivePlan) {
  return {
    id: plan.id,
    title: plan.title,
    notes: plan.notes,
    nutritionistName: plan.nutritionist.fullName,
    createdAt: plan.createdAt,
    days: plan.days.map((day) => {
      let dayTotals = zero();
      const meals = day.meals.map((meal) => {
        let mealTotals = zero();
        const items = meal.items.map((item) => {
          const food = toFoodDto(item.food);
          const quantity = Number(item.quantity);
          const totals = {
            calories: food.calories * quantity,
            proteinG: food.proteinG * quantity,
            carbsG: food.carbsG * quantity,
            fatG: food.fatG * quantity,
          };
          mealTotals = add(mealTotals, totals);
          return { id: item.id, food, quantity, notes: item.notes, totals: round(totals) };
        });
        dayTotals = add(dayTotals, mealTotals);
        return { id: meal.id, mealType: meal.mealType, position: meal.position, notes: meal.notes, items, totals: round(mealTotals) };
      });
      return { id: day.id, dayNumber: day.dayNumber, name: day.name, meals, totals: round(dayTotals) };
    }),
  };
}

// Los alimentos deben existir en el catálogo (mensaje claro en vez de un error 500).
async function unknownFoods(plan: MealPlanInput): Promise<Issue[]> {
  const ids = [...new Set(plan.days.flatMap((d) => d.meals.flatMap((m) => m.items.map((i) => i.foodId))))];
  const found = await prisma.food.findMany({ where: { id: { in: ids } }, select: { id: true } });
  const known = new Set(found.map((food) => food.id));
  return plan.days.flatMap((day, d) =>
    day.meals.flatMap((meal, m) =>
      meal.items.flatMap((item, i) =>
        known.has(item.foodId)
          ? []
          : [{ path: `days.${d}.meals.${m}.items.${i}.foodId`, message: "Elige un alimento de la lista" }],
      ),
    ),
  );
}

// ---------------------------------------------------------------------------------------
// Catálogo de alimentos: cualquier rol con sesión. ?buscar=<texto> filtra por nombre.
export const foodsRouter = Router();
foodsRouter.use(requireRole());

foodsRouter.get("/", async (req, res) => {
  const search = typeof req.query.buscar === "string" ? req.query.buscar.trim().slice(0, 60) : "";
  const foods = await prisma.food.findMany({
    where: search ? { name: { contains: search, mode: "insensitive" } } : undefined,
    orderBy: { name: "asc" },
  });
  res.json(foods.map(toFoodDto));
});

// ---------------------------------------------------------------------------------------
// Profesional: /professional/clients/:clientId/meal-plan
export const professionalMealPlanRouter = Router({ mergeParams: true });
professionalMealPlanRouter.use(requireRole("NUTRITIONIST", "COACH"), requireAssignedClient);

professionalMealPlanRouter.get("/", async (_req, res) => {
  const plan = await findActivePlan(res.locals.clientId);
  res.json(plan ? toMealPlanDto(plan) : null);
});

// Solo el nutricionista arma el plan (RF-18). En una transacción: desactiva el vigente y crea el
// nuevo con sus días, comidas y alimentos. Si algo falla, no cambia nada.
professionalMealPlanRouter.post("/", requireRole("NUTRITIONIST"), async (req, res) => {
  const parsed = mealPlanSchema.safeParse(req.body);
  if (!parsed.success) {
    invalid(res, parsed.error.issues.map((issue) => ({ path: issue.path.map(String).join("."), message: issue.message })));
    return;
  }
  const plan = parsed.data;
  const missing = await unknownFoods(plan);
  if (missing.length > 0) {
    invalid(res, missing);
    return;
  }
  const clientId: string = res.locals.clientId;
  try {
    await prisma.$transaction(async (tx) => {
      await tx.mealPlan.updateMany({ where: { clientId, isActive: true }, data: { isActive: false } });
      await tx.mealPlan.create({
        data: {
          clientId,
          nutritionistId: req.profile!.id,
          title: plan.title,
          notes: plan.notes,
          days: {
            create: plan.days.map((day) => ({
              dayNumber: day.dayNumber,
              name: day.name,
              meals: {
                create: day.meals.map((meal, m) => ({
                  mealType: meal.mealType,
                  position: m + 1,
                  notes: meal.notes,
                  items: { create: meal.items.map((item) => ({ foodId: item.foodId, quantity: item.quantity, notes: item.notes })) },
                })),
              },
            })),
          },
        },
      });
    });
  } catch (error) {
    // Dos guardados al mismo tiempo: el índice único de "un plan vigente" frena al segundo.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      res.status(409).json({ error: "Otro plan se guardó al mismo tiempo para este cliente. Recarga e inténtalo de nuevo." });
      return;
    }
    throw error;
  }
  const saved = await findActivePlan(clientId);
  res.status(201).json(saved ? toMealPlanDto(saved) : null);
});

// ---------------------------------------------------------------------------------------
// Cliente: /client/meal-plan. Solo consulta (no exige suscripción). Sale de req.profile.
export const clientMealPlanRouter = Router();
clientMealPlanRouter.use(requireRole("CLIENT"));

clientMealPlanRouter.get("/", async (req, res) => {
  const plan = await findActivePlan(req.profile!.id);
  res.json(plan ? toMealPlanDto(plan) : null);
});

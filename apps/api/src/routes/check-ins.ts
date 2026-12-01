import { Router } from "express";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../db";
import { requireRole } from "../auth";
import { hasActiveAssignment, requireAssignedClient } from "../access";
import { requireActiveSubscription } from "../subscription";
import { addDays, fromDbDate, mondayOf, toDbDate, todayInCostaRica } from "../dates";
import { checkInCommentSchema, checkInSchema } from "../schemas/check-in";

// Check-ins semanales (RF-23, RF-24, RF-25). Actividad P16-1: solo API, sin fotos (P16-3).
// - El cliente envía uno por semana (UNIQUE client_id + week_start); nace "enviado".
// - Cliente y profesionales asignados consultan el historial con los comentarios.
// - El profesional comenta; el check-in pasa a "revisado" (y se puede seguir comentando:
//   decisión del 1/12/2026).

const include = {
  comments: {
    orderBy: { createdAt: "asc" },
    include: { author: { select: { fullName: true, role: true } } },
  },
  photos: { orderBy: { createdAt: "asc" }, select: { id: true, angle: true, createdAt: true } },
} satisfies Prisma.WeeklyCheckInInclude;

type CheckInRow = Prisma.WeeklyCheckInGetPayload<{ include: typeof include }>;

// Prisma devuelve numeric como Decimal (como decimal en C#); en JSON va como número.
const num = (value: Prisma.Decimal | null) => (value === null ? null : Number(value));

function toCheckInDto(row: CheckInRow) {
  return {
    id: row.id,
    weekStart: fromDbDate(row.weekStart),
    weightKg: num(row.weightKg),
    waistCm: num(row.waistCm),
    sleepHours: num(row.sleepHours),
    avgDailySteps: row.avgDailySteps,
    adherence: row.adherence,
    mood: row.mood,
    notes: row.notes,
    status: row.status,
    submittedAt: row.submittedAt,
    reviewedAt: row.reviewedAt,
    comments: row.comments.map((comment) => ({
      id: comment.id,
      body: comment.body,
      authorName: comment.author.fullName,
      authorRole: comment.author.role,
      createdAt: comment.createdAt,
    })),
    // Las fotos se ven por GET /check-in-photos/:id (P16-3), que revisa los permisos.
    photos: row.photos,
  };
}

const history = (clientId: string) =>
  prisma.weeklyCheckIn.findMany({ where: { clientId }, orderBy: { weekStart: "desc" }, include });

// ---------------------------------------------------------------------------------------
// Cliente: /client/check-ins. El cliente se identifica con req.profile.
export const clientCheckInsRouter = Router();
clientCheckInsRouter.use(requireRole("CLIENT"));

// Historial y la semana actual (lunes) para que la web sepa si ya lo envió.
clientCheckInsRouter.get("/", async (req, res) => {
  const rows = await history(req.profile!.id);
  res.json({ currentWeek: mondayOf(todayInCostaRica()), checkIns: rows.map(toCheckInDto) });
});

clientCheckInsRouter.post("/", requireActiveSubscription, async (req, res) => {
  const parsed = checkInSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Datos inválidos", fieldErrors: z.flattenError(parsed.error).fieldErrors });
    return;
  }
  const { week, ...values } = parsed.data;
  const currentMonday = mondayOf(todayInCostaRica());
  const weekStart = week === "current" ? currentMonday : addDays(currentMonday, -7);
  const clientId = req.profile!.id;
  const duplicate = { error: "Ya enviaste el check-in de esa semana.", code: "CHECKIN_DUPLICATE" };

  // RF-23, 3a: un check-in por semana. Se revisa antes y, por si dos envíos llegan juntos,
  // también se atrapa el error del índice único (P2002).
  if (await prisma.weeklyCheckIn.findUnique({ where: { clientId_weekStart: { clientId, weekStart: toDbDate(weekStart) } } })) {
    res.status(409).json(duplicate);
    return;
  }
  try {
    const created = await prisma.weeklyCheckIn.create({
      data: { clientId, weekStart: toDbDate(weekStart), ...values },
      include,
    });
    res.status(201).json(toCheckInDto(created));
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      res.status(409).json(duplicate);
      return;
    }
    throw error;
  }
});

// ---------------------------------------------------------------------------------------
// Profesional: historial de un cliente suyo (RF-24). /professional/clients/:clientId/check-ins
export const professionalClientCheckInsRouter = Router({ mergeParams: true });
professionalClientCheckInsRouter.use(requireRole("COACH", "NUTRITIONIST"), requireAssignedClient);

professionalClientCheckInsRouter.get("/", async (_req, res) => {
  const rows = await history(res.locals.clientId);
  res.json(rows.map(toCheckInDto));
});

// ---------------------------------------------------------------------------------------
// Profesional: pendientes de todos sus clientes, detalle y comentario (RF-25).
// /professional/check-ins
export const professionalCheckInsRouter = Router();
professionalCheckInsRouter.use(requireRole("COACH", "NUTRITIONIST"));

professionalCheckInsRouter.get("/pendientes", async (req, res) => {
  const assignments = await prisma.professionalAssignment.findMany({
    where: { professionalId: req.profile!.id, endedAt: null },
    select: { clientId: true },
  });
  const rows = await prisma.weeklyCheckIn.findMany({
    where: { clientId: { in: assignments.map((a) => a.clientId) }, status: "SUBMITTED" },
    orderBy: { submittedAt: "asc" },
    include: { ...include, client: { select: { id: true, fullName: true } } },
  });
  res.json(rows.map((row) => ({ ...toCheckInDto(row), client: row.client })));
});

// Busca el check-in y comprueba que su cliente esté asignado a quien llama. Si no, 403 (no 404:
// así no se revela si existe).
async function findOwnCheckIn(checkInId: string, professionalId: string) {
  const id = z.uuid().safeParse(checkInId);
  if (!id.success) return null;
  const row = await prisma.weeklyCheckIn.findUnique({
    where: { id: id.data },
    include: { ...include, client: { select: { id: true, fullName: true } } },
  });
  if (!row || !(await hasActiveAssignment(professionalId, row.clientId))) return null;
  return row;
}

professionalCheckInsRouter.get("/:checkInId", async (req, res) => {
  const row = await findOwnCheckIn(req.params.checkInId, req.profile!.id);
  if (!row) {
    res.status(403).json({ error: "Acceso denegado" });
    return;
  }
  res.json({ ...toCheckInDto(row), client: row.client });
});

professionalCheckInsRouter.post("/:checkInId/comments", async (req, res) => {
  const row = await findOwnCheckIn(req.params.checkInId, req.profile!.id);
  if (!row) {
    res.status(403).json({ error: "Acceso denegado" });
    return;
  }
  const parsed = checkInCommentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Datos inválidos", fieldErrors: z.flattenError(parsed.error).fieldErrors });
    return;
  }
  // En una transacción: el comentario y el cambio a "revisado" (la primera revisión queda en
  // reviewed_at).
  await prisma.$transaction([
    prisma.checkInComment.create({ data: { checkInId: row.id, authorId: req.profile!.id, body: parsed.data.body } }),
    prisma.weeklyCheckIn.update({
      where: { id: row.id },
      data: { status: "REVIEWED", reviewedAt: row.reviewedAt ?? new Date() },
    }),
  ]);
  const saved = await findOwnCheckIn(row.id, req.profile!.id);
  res.status(201).json(saved ? { ...toCheckInDto(saved), client: saved.client } : null);
});

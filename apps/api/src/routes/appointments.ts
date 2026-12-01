import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db";
import { requireRole } from "../auth";
import { requireAssignedClient } from "../access";
import { parseCostaRicaDateTime } from "../dates";
import {
  appointmentSchema,
  statusLabels,
  statusSchema,
  TRANSITIONS,
  type AppointmentStatusValue,
} from "../schemas/appointment";

// Citas (RF-27, RF-28). Actividad P17-3: solo API.
// - El coach o el nutricionista agenda una cita con un cliente suyo; nace "programada".
// - Los dos participantes la ven en su agenda y cambian el estado según TRANSITIONS.

const include = {
  client: { select: { id: true, fullName: true } },
  professional: { select: { id: true, fullName: true, role: true } },
} as const;

type Row = NonNullable<Awaited<ReturnType<typeof findAppointment>>>;
const findAppointment = (id: string) => prisma.appointment.findUnique({ where: { id }, include });

// Para quien llama: el otro participante y qué cambios de estado puede hacer ahora.
function toAppointmentDto(row: Row, meId: string) {
  const meIsClient = row.clientId === meId;
  const side = meIsClient ? "CLIENT" : "PROFESSIONAL";
  const past = row.startsAt.getTime() <= Date.now();
  const allowed = Object.entries(TRANSITIONS[row.status as AppointmentStatusValue])
    .filter(([to, who]) => who?.includes(side) && (to !== "COMPLETED" || past))
    .map(([to]) => to);
  return {
    id: row.id,
    startsAt: row.startsAt,
    durationMinutes: row.durationMinutes,
    type: row.type,
    status: row.status,
    notes: row.notes,
    other: meIsClient
      ? { id: row.professional.id, fullName: row.professional.fullName, role: row.professional.role }
      : { id: row.client.id, fullName: row.client.fullName, role: "CLIENT" },
    allowedStatuses: allowed,
  };
}

// ---------------------------------------------------------------------------------------
// Profesional: agendar con un cliente suyo (RF-27). /professional/clients/:clientId/appointments
export const professionalAppointmentsRouter = Router({ mergeParams: true });
professionalAppointmentsRouter.use(requireRole("COACH", "NUTRITIONIST"), requireAssignedClient);

professionalAppointmentsRouter.post("/", async (req, res) => {
  const parsed = appointmentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Datos inválidos", fieldErrors: z.flattenError(parsed.error).fieldErrors });
    return;
  }
  const created = await prisma.appointment.create({
    data: { clientId: res.locals.clientId, professionalId: req.profile!.id, ...parsed.data },
    include,
  });
  res.status(201).json(toAppointmentDto(created, req.profile!.id));
});

// ---------------------------------------------------------------------------------------
// Participantes: agenda y cambio de estado (RF-28). /appointments
export const appointmentsRouter = Router();
appointmentsRouter.use(requireRole("CLIENT", "COACH", "NUTRITIONIST"));

// Citas donde quien llama participa, de la más próxima a la más lejana. ?desde y ?hasta
// (fechas u horas de Costa Rica) son opcionales.
appointmentsRouter.get("/", async (req, res) => {
  const me = req.profile!;
  const range: { gte?: Date; lte?: Date } = {};
  for (const [param, key] of [["desde", "gte"], ["hasta", "lte"]] as const) {
    const raw = req.query[param];
    if (typeof raw === "string" && raw) {
      const date = parseCostaRicaDateTime(raw.length === 10 ? `${raw}T${key === "gte" ? "00:00" : "23:59"}` : raw);
      if (!date) {
        res.status(400).json({ error: "Datos inválidos", fieldErrors: { [param]: ["Usa una fecha válida"] } });
        return;
      }
      range[key] = date;
    }
  }
  const rows = await prisma.appointment.findMany({
    where: {
      ...(me.role === "CLIENT" ? { clientId: me.id } : { professionalId: me.id }),
      ...(range.gte || range.lte ? { startsAt: range } : {}),
    },
    orderBy: { startsAt: "asc" },
    include,
  });
  res.json(rows.map((row) => toAppointmentDto(row, me.id)));
});

appointmentsRouter.patch("/:id/status", async (req, res) => {
  const me = req.profile!;
  const id = z.uuid().safeParse(req.params.id);
  const row = id.success ? await findAppointment(id.data) : null;
  // Solo sus participantes (RF-28, 2a). 403 también si no existe, para no revelar nada.
  if (!row || (row.clientId !== me.id && row.professionalId !== me.id)) {
    res.status(403).json({ error: "Acceso denegado" });
    return;
  }
  const parsed = statusSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Datos inválidos", fieldErrors: z.flattenError(parsed.error).fieldErrors });
    return;
  }
  const from = row.status as AppointmentStatusValue;
  const to = parsed.data.status;
  const side = row.clientId === me.id ? "CLIENT" : "PROFESSIONAL";
  const who = TRANSITIONS[from][to];
  // RF-28, 3a: transición no permitida (por el estado o por quién la pide).
  if (!who) {
    res.status(409).json({ error: `No se puede pasar de ${statusLabels[from]} a ${statusLabels[to]}.`, code: "INVALID_TRANSITION" });
    return;
  }
  if (!who.includes(side)) {
    res.status(409).json({
      error: side === "CLIENT" ? `Solo el profesional puede marcar la cita como ${statusLabels[to].toLowerCase()}.` : `Solo el cliente puede marcar la cita como ${statusLabels[to].toLowerCase()}.`,
      code: "INVALID_TRANSITION",
    });
    return;
  }
  if (to === "COMPLETED" && row.startsAt.getTime() > Date.now()) {
    res.status(409).json({ error: "La cita todavía no ha ocurrido: se puede marcar completada después de la hora.", code: "INVALID_TRANSITION" });
    return;
  }
  // Solo cambia si sigue en el estado que se leyó (por si dos personas la cambian a la vez).
  const updated = await prisma.appointment.updateMany({ where: { id: row.id, status: from }, data: { status: to } });
  if (updated.count === 0) {
    res.status(409).json({ error: "La cita cambió mientras tanto. Recarga e inténtalo de nuevo.", code: "INVALID_TRANSITION" });
    return;
  }
  const saved = await findAppointment(row.id);
  res.json(toAppointmentDto(saved!, me.id));
});

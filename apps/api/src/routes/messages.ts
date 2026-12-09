import { Router, type Request, type Response } from "express";
import type { Profile } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../db";
import { requireRole } from "../auth";
import { hasActiveAssignment } from "../access";
import { ACCESS_STATUSES, currentSubscription } from "../subscription";
import { labeledText } from "../schemas/common";

// Mensajes entre el cliente y cada profesional asignado (RF-26). Actividad P17-1.
// Una conversación por pareja cliente–profesional (UNIQUE client_id + professional_id,
// decisión 4 del modelo); se crea al enviar el primer mensaje. read_at es el "visto".
// Decisiones del 1/12/2026:
// - El cliente sin suscripción activa puede leer pero no enviar (regla de P6).
// - Si la asignación terminó, el cliente sigue viendo el historial, pero nadie puede escribir.
// - Sin tiempo real: la web consulta cada pocos segundos mientras la conversación está abierta.
// - Mensajes de hasta 2.000 caracteres.

export const MESSAGE_MAX = 2000;
const PAGE_SIZE = 50;

const messageSchema = z.object({ body: labeledText("el mensaje", MESSAGE_MAX) });

// La pareja se arma con quien llama (req.profile) y el id del otro. La API decide quién es el
// cliente y quién el profesional según los roles; nunca se confía en lo que diga el navegador.
type Pair = {
  clientId: string;
  professionalId: string;
  other: Pick<Profile, "id" | "fullName" | "role">;
  assigned: boolean; // asignación vigente hoy
};

async function resolvePair(me: Profile, otherId: string): Promise<Pair | null> {
  const id = z.uuid().safeParse(otherId);
  if (!id.success) return null;
  const other = await prisma.profile.findUnique({
    where: { id: id.data },
    select: { id: true, fullName: true, role: true, isActive: true },
  });
  // Un profesional desactivado ya no conversa, pero el cliente conserva el historial (QA 8/12/2026):
  // permissions() solo deja leer si la conversación existe y nunca deja escribir sin asignación.
  if (!other || (!other.isActive && me.role !== "CLIENT")) return null;
  const meIsClient = me.role === "CLIENT";
  const otherIsClient = other.role === "CLIENT";
  // Cliente con cliente o profesional con profesional: no hay conversación posible.
  if (meIsClient === otherIsClient || other.role === "ADMIN") return null;
  const clientId = meIsClient ? me.id : other.id;
  const professionalId = meIsClient ? other.id : me.id;
  return {
    clientId,
    professionalId,
    other: { id: other.id, fullName: other.fullName, role: other.role },
    assigned: await hasActiveAssignment(professionalId, clientId),
  };
}

// Qué puede hacer quien llama con esa pareja.
async function permissions(me: Profile, pair: Pair) {
  const conversation = await prisma.conversation.findUnique({
    where: { clientId_professionalId: { clientId: pair.clientId, professionalId: pair.professionalId } },
  });
  // Leer: con asignación vigente; el cliente, también el historial de una asignación terminada.
  const canRead = pair.assigned || (me.role === "CLIENT" && conversation !== null);
  let canWrite = pair.assigned;
  let reason: string | null = pair.assigned ? null : "Ya no tienes asignado a este profesional.";
  if (canWrite && me.role === "CLIENT") {
    const subscription = await currentSubscription(me.id);
    if (!subscription || !ACCESS_STATUSES.includes(subscription.status)) {
      canWrite = false;
      reason = "Necesitas una suscripción activa para enviar mensajes.";
    }
  }
  return { conversation, canRead, canWrite, reason };
}

function toMessageDto(message: { id: string; senderId: string; body: string; sentAt: Date; readAt: Date | null }, meId: string) {
  return {
    id: message.id,
    body: message.body,
    sentAt: message.sentAt,
    readAt: message.readAt,
    mine: message.senderId === meId,
  };
}

export const conversationsRouter = Router();
conversationsRouter.use(requireRole("CLIENT", "COACH", "NUTRITIONIST"));

// Conversaciones posibles de quien llama: una por cada pareja con asignación vigente (aunque
// todavía no tenga mensajes) y, para el cliente, las de asignaciones terminadas con historial.
conversationsRouter.get("/", async (req, res) => {
  const me = req.profile!;
  const meIsClient = me.role === "CLIENT";
  const assignments = await prisma.professionalAssignment.findMany({
    where: meIsClient ? { clientId: me.id, endedAt: null } : { professionalId: me.id, endedAt: null },
    include: {
      client: { select: { id: true, fullName: true, role: true } },
      professional: { select: { id: true, fullName: true, role: true } },
    },
  });
  const conversations = await prisma.conversation.findMany({
    where: meIsClient ? { clientId: me.id } : { professionalId: me.id },
    include: {
      client: { select: { id: true, fullName: true, role: true } },
      professional: { select: { id: true, fullName: true, role: true } },
      messages: { orderBy: { sentAt: "desc" }, take: 1 },
    },
  });

  const rows = new Map<string, { other: { id: string; fullName: string; role: string }; assigned: boolean }>();
  for (const a of assignments) {
    const other = meIsClient ? a.professional : a.client;
    rows.set(other.id, { other, assigned: true });
  }
  for (const c of conversations) {
    const other = meIsClient ? c.professional : c.client;
    if (!rows.has(other.id) && meIsClient) rows.set(other.id, { other, assigned: false });
  }

  const result = await Promise.all(
    [...rows.values()].map(async ({ other, assigned }) => {
      const conversation = conversations.find((c) => (meIsClient ? c.professionalId : c.clientId) === other.id);
      const unread = conversation
        ? await prisma.message.count({ where: { conversationId: conversation.id, senderId: { not: me.id }, readAt: null } })
        : 0;
      const last = conversation?.messages[0];
      return {
        other,
        assigned,
        unread,
        lastMessage: last ? toMessageDto(last, me.id) : null,
      };
    }),
  );
  // Primero las de mensajes más recientes; las vacías al final, por nombre.
  result.sort((a, b) => {
    const at = a.lastMessage ? new Date(a.lastMessage.sentAt).getTime() : 0;
    const bt = b.lastMessage ? new Date(b.lastMessage.sentAt).getTime() : 0;
    return bt - at || a.other.fullName.localeCompare(b.other.fullName, "es");
  });
  res.json(result);
});

async function loadPair(req: Request, res: Response) {
  const me = req.profile!;
  const pair = await resolvePair(me, String(req.params.otherId));
  if (!pair) {
    res.status(403).json({ error: "Acceso denegado" });
    return null;
  }
  const perms = await permissions(me, pair);
  if (!perms.canRead) {
    res.status(403).json({ error: "Acceso denegado" });
    return null;
  }
  return { me, pair, ...perms };
}

// Mensajes de la pareja, del más viejo al más nuevo: los últimos 50, o los anteriores a ?antes=.
// Al consultarlos se marcan como vistos los recibidos (RF-26, paso 4).
conversationsRouter.get("/:otherId/messages", async (req, res) => {
  const ctx = await loadPair(req, res);
  if (!ctx) return;
  const { me, pair, conversation, canWrite, reason } = ctx;
  const before = typeof req.query.antes === "string" ? new Date(req.query.antes) : null;
  if (before && Number.isNaN(before.getTime())) {
    res.status(400).json({ error: "Datos inválidos", fieldErrors: { antes: ["Usa una fecha válida"] } });
    return;
  }
  let messages: { id: string; senderId: string; body: string; sentAt: Date; readAt: Date | null }[] = [];
  if (conversation) {
    await prisma.message.updateMany({
      where: { conversationId: conversation.id, senderId: { not: me.id }, readAt: null },
      data: { readAt: new Date() },
    });
    messages = await prisma.message.findMany({
      where: { conversationId: conversation.id, ...(before ? { sentAt: { lt: before } } : {}) },
      orderBy: { sentAt: "desc" },
      take: PAGE_SIZE + 1,
    });
  }
  const hasMore = messages.length > PAGE_SIZE;
  res.json({
    other: pair.other,
    canWrite,
    reason,
    hasMore,
    messages: messages.slice(0, PAGE_SIZE).reverse().map((m) => toMessageDto(m, me.id)),
  });
});

// Envía un mensaje; crea la conversación si es el primero (upsert por la pareja).
conversationsRouter.post("/:otherId/messages", async (req, res) => {
  const ctx = await loadPair(req, res);
  if (!ctx) return;
  const { me, pair, canWrite, reason } = ctx;
  if (!canWrite) {
    res.status(403).json({ error: reason ?? "No puedes escribir en esta conversación.", code: "CANNOT_WRITE" });
    return;
  }
  const parsed = messageSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Datos inválidos", fieldErrors: z.flattenError(parsed.error).fieldErrors });
    return;
  }
  const conversation = await prisma.conversation.upsert({
    where: { clientId_professionalId: { clientId: pair.clientId, professionalId: pair.professionalId } },
    create: { clientId: pair.clientId, professionalId: pair.professionalId },
    update: {},
  });
  const message = await prisma.message.create({
    data: { conversationId: conversation.id, senderId: me.id, body: parsed.data.body },
  });
  res.status(201).json(toMessageDto(message, me.id));
});

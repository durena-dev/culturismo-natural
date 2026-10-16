import { Router } from "express";
import { clerkClient, getAuth } from "@clerk/express";
import { LeadStatus, Role } from "@prisma/client";
import { prisma } from "../db";

// RF-04: canjear la invitación y registrarse.
export const invitationsRouter = Router();

const INVALID = "La invitación no es válida o ya fue usada.";

// "ana.perez@gmail.com" → "a***@gmail.com"
function maskEmail(email: string) {
  const [user, domain] = email.split("@");
  return `${user[0]}***@${domain}`;
}

async function findUsableLead(token: string) {
  const lead = await prisma.lead.findUnique({ where: { inviteToken: token } });
  return lead?.status === LeadStatus.APPROVED && !lead.redeemedAt ? lead : null;
}

// Pública: valida el token antes de mostrar el formulario de registro.
// Devuelve el correo para escribirlo de antemano en el formulario de Clerk.
invitationsRouter.get("/:token", async (req, res) => {
  const lead = await findUsableLead(req.params.token);
  if (!lead) {
    res.status(404).json({ error: INVALID });
    return;
  }
  res.json({ fullName: lead.fullName, email: lead.email });
});

// Requiere sesión de Clerk (la cuenta recién creada), pero todavía no un Profile:
// por eso no usa requireRole.
invitationsRouter.post("/:token/redeem", async (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) {
    res.status(401).json({ error: "No autenticado" });
    return;
  }

  const lead = await prisma.lead.findUnique({
    where: { inviteToken: req.params.token },
  });

  // Si esta misma cuenta ya canjeó la invitación, se responde igual que la primera vez.
  const existing = await prisma.profile.findUnique({
    where: { clerkUserId: userId },
  });
  if (existing) {
    if (lead && existing.leadId === lead.id) {
      res.json({ ok: true });
      return;
    }
    res.status(409).json({ error: "Tu cuenta ya tiene un perfil en la plataforma." });
    return;
  }

  if (!lead || lead.status !== LeadStatus.APPROVED || lead.redeemedAt) {
    res.status(404).json({ error: INVALID });
    return;
  }

  // Decisión de P4: el correo de la cuenta debe coincidir con el de la solicitud.
  // Solo cuentan los correos que Clerk ya verificó (con el código enviado al correo).
  const user = await clerkClient.users.getUser(userId);
  const verifiedEmails = user.emailAddresses
    .filter((address) => address.verification?.status === "verified")
    .map((address) => address.emailAddress.toLowerCase());
  if (!verifiedEmails.includes(lead.email)) {
    res.status(403).json({
      error: `Usa el mismo correo con el que enviaste tu solicitud: ${maskEmail(lead.email)}`,
    });
    return;
  }

  // Un solo uso: se marca la invitación solo si sigue sin usar, y en la misma
  // transacción se crea el perfil. Si dos intentos llegan a la vez, solo uno gana.
  const redeemed = await prisma.$transaction(async (tx) => {
    const { count } = await tx.lead.updateMany({
      where: { id: lead.id, status: LeadStatus.APPROVED, redeemedAt: null },
      data: { redeemedAt: new Date() },
    });
    if (count === 0) return false;
    await tx.profile.create({
      data: {
        clerkUserId: userId,
        email: lead.email,
        fullName: lead.fullName,
        role: Role.CLIENT,
        leadId: lead.id,
      },
    });
    return true;
  });

  if (!redeemed) {
    res.status(404).json({ error: INVALID });
    return;
  }
  res.status(201).json({ ok: true });
});

import { Router } from "express";
import type { ClientProfile } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../db";
import { requireRole } from "../auth";
import { clientProfileSchema } from "../schemas/client-profile";

// RF-11: el cliente completa y edita su perfil.
// El cliente se identifica con req.profile (la sesión), nunca con un id del navegador.
// No usa requireActiveSubscription: la regla de P6 permite completar el perfil sin pagar.
export const clientProfileRouter = Router();
clientProfileRouter.use(requireRole("CLIENT"));

// Prisma devuelve numeric como Decimal (como decimal en C#); en JSON lo mandamos como número.
export function toClientProfileDto(profile: ClientProfile) {
  return {
    heightCm: profile.heightCm === null ? null : Number(profile.heightCm),
    weightKg: profile.weightKg === null ? null : Number(profile.weightKg),
    goal: profile.goal,
    experienceLevel: profile.experienceLevel,
    injuries: profile.injuries,
    availability: profile.availability,
    onboardingCompleted: profile.onboardingCompleted,
    updatedAt: profile.updatedAt,
  };
}

// El perfil guardado, o null si todavía no lo completa. Mientras no exista, se sugieren
// meta, lesiones y disponibilidad de su solicitud (RF-02) para no pedirle lo mismo dos veces.
clientProfileRouter.get("/", async (req, res) => {
  const me = await prisma.profile.findUnique({
    where: { id: req.profile!.id },
    select: {
      clientProfile: true,
      lead: { select: { goal: true, injuries: true, availability: true } },
    },
  });

  res.json({
    profile: me?.clientProfile ? toClientProfileDto(me.clientProfile) : null,
    suggested: me?.clientProfile ? null : (me?.lead ?? null),
  });
});

// Crea o actualiza el perfil (upsert, como un MERGE) y marca el onboarding como completado.
clientProfileRouter.put("/", async (req, res) => {
  const parsed = clientProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Datos inválidos",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    });
    return;
  }

  const data = { ...parsed.data, onboardingCompleted: true };
  const profile = await prisma.clientProfile.upsert({
    where: { profileId: req.profile!.id },
    create: { profileId: req.profile!.id, ...data },
    update: data,
  });
  res.json(toClientProfileDto(profile));
});

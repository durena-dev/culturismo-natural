import { randomBytes } from "node:crypto";
import { Router } from "express";
import { clerkClient } from "@clerk/express";
import { Prisma, Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../db";
import { requireRole } from "../auth";
import {
  createProfessionalSchema,
  updateProfessionalSchema,
} from "../schemas/professional";

// RF-10: el Administrador registra y edita coaches y nutricionistas.
export const adminProfessionalsRouter = Router();
adminProfessionalsRouter.use(requireRole("ADMIN"));

const PROFESSIONAL_ROLES = [Role.COACH, Role.NUTRITIONIST];

const include = {
  professionalProfile: true,
  // Cuántos clientes tiene asignados hoy (asignaciones sin ended_at).
  _count: {
    select: { professionalAssignments: { where: { endedAt: null } } },
  },
} satisfies Prisma.ProfileInclude;

type ProfessionalRow = Prisma.ProfileGetPayload<{ include: typeof include }>;

function toDto(row: ProfessionalRow) {
  return {
    id: row.id,
    email: row.email,
    fullName: row.fullName,
    phone: row.phone,
    role: row.role,
    isActive: row.isActive,
    specialty: row.professionalProfile?.specialty ?? null,
    bio: row.professionalProfile?.bio ?? null,
    licenseNumber: row.professionalProfile?.licenseNumber ?? null,
    activeClients: row._count.professionalAssignments,
  };
}

function badRequest(error: z.ZodError) {
  return {
    error: "Datos inválidos",
    fieldErrors: z.flattenError(error).fieldErrors,
  };
}

adminProfessionalsRouter.get("/", async (_req, res) => {
  const rows = await prisma.profile.findMany({
    where: { role: { in: PROFESSIONAL_ROLES } },
    include,
    orderBy: [{ isActive: "desc" }, { fullName: "asc" }],
  });
  res.json(rows.map(toDto));
});

// Alta: crea la cuenta en Clerk y el Profile + ProfessionalProfile.
// La contraseña es aleatoria y nadie la conoce: el profesional define la suya con
// "¿Olvidaste tu contraseña?" en /sign-in (decisión de P5).
adminProfessionalsRouter.post("/", async (req, res) => {
  const parsed = createProfessionalSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json(badRequest(parsed.error));
    return;
  }
  const { email, role, fullName, phone, specialty, bio, licenseNumber } =
    parsed.data;

  const emailTaken =
    (await prisma.profile.count({ where: { email } })) > 0;
  if (emailTaken) {
    res.status(409).json(duplicateEmail());
    return;
  }

  const [firstName, ...rest] = fullName.split(/\s+/);
  let clerkUserId: string;
  try {
    const user = await clerkClient.users.createUser({
      emailAddress: [email],
      firstName,
      lastName: rest.join(" ") || undefined,
      password: randomBytes(24).toString("base64url"),
    });
    clerkUserId = user.id;
  } catch (error) {
    if (clerkErrorCode(error) === "form_identifier_exists") {
      res.status(409).json(duplicateEmail());
      return;
    }
    throw error;
  }

  try {
    const row = await prisma.profile.create({
      data: {
        clerkUserId,
        email,
        fullName,
        phone,
        role,
        professionalProfile: { create: { specialty, bio, licenseNumber } },
      },
      include,
    });
    res.status(201).json(toDto(row));
  } catch (error) {
    // Si falla la base, se borra la cuenta de Clerk para no dejarla huérfana.
    await clerkClient.users.deleteUser(clerkUserId).catch(() => undefined);
    throw error;
  }
});

// Edición de datos y activación o desactivación.
adminProfessionalsRouter.patch("/:id", async (req, res) => {
  const id = z.uuid().safeParse(req.params.id);
  const parsed = updateProfessionalSchema.safeParse(req.body);
  if (!id.success) {
    res.status(404).json({ error: "Profesional no encontrado" });
    return;
  }
  if (!parsed.success) {
    res.status(400).json(badRequest(parsed.error));
    return;
  }

  const current = await prisma.profile.findFirst({
    where: { id: id.data, role: { in: PROFESSIONAL_ROLES } },
    include,
  });
  if (!current) {
    res.status(404).json({ error: "Profesional no encontrado" });
    return;
  }

  const { isActive, fullName, phone, specialty, bio, licenseNumber } =
    parsed.data;

  // Decisión de P5: no se desactiva a quien tiene clientes; primero se reasignan.
  if (isActive === false && current._count.professionalAssignments > 0) {
    res.status(409).json({
      error: `Tiene ${current._count.professionalAssignments} cliente(s) asignado(s). Reasígnalos antes de desactivarlo.`,
    });
    return;
  }

  const row = await prisma.profile.update({
    where: { id: current.id },
    data: {
      isActive,
      fullName,
      phone,
      professionalProfile: {
        upsert: {
          create: { specialty, bio, licenseNumber },
          update: { specialty, bio, licenseNumber },
        },
      },
    },
    include,
  });
  res.json(toDto(row));
});

// Los errores de la API de Clerk traen clerkError: true y una lista errors[] con un código.
function clerkErrorCode(error: unknown): string | undefined {
  if (typeof error === "object" && error !== null && "clerkError" in error) {
    const errors = (error as { errors?: { code?: string }[] }).errors;
    return errors?.[0]?.code;
  }
  return undefined;
}

function duplicateEmail() {
  const message = "Ya existe una cuenta con este correo.";
  return { error: message, fieldErrors: { email: [message] } };
}

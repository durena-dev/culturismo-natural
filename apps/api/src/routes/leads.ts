import { Router } from "express";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../db";
import { createLeadSchema } from "../schemas/lead";

export const leadsRouter = Router();

// RF-02: enviar solicitud de acceso. Pública (no requiere sesión).
leadsRouter.post("/", async (req, res) => {
  const parsed = createLeadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Datos inválidos",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    });
    return;
  }

  try {
    const lead = await prisma.lead.create({ data: parsed.data });
    res.status(201).json({ id: lead.id });
  } catch (error) {
    // Índice único filtrado Lead_email_open_key: ya hay una solicitud abierta con ese correo.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      res.status(409).json({
        error: "Ya tienes una solicitud en revisión con este correo.",
        fieldErrors: {
          email: ["Ya tienes una solicitud en revisión con este correo."],
        },
      });
      return;
    }
    throw error;
  }
});

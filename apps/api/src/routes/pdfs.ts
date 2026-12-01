import { Router, type Response } from "express";
import type { TDocumentDefinitions } from "pdfmake/interfaces";
import { requireRole } from "../auth";
import { requireAssignedClient } from "../access";
import { mealPlanDocument, sendPdf, trainingPlanDocument } from "../pdf";

// Descargas en PDF de los planes (RF-22). Actividad P14-1.
// Mismas reglas que ver el plan: el cliente, el suyo (sale de req.profile); el coach, el de
// entrenamiento de un cliente suyo; el nutricionista y el coach asignados, el alimenticio.
// Sin plan vigente: 404 con mensaje (la web no muestra el botón en ese caso).

async function respond(res: Response, build: Promise<TDocumentDefinitions | null>, filename: string, missing: string) {
  const document = await build;
  if (!document) {
    res.status(404).json({ error: missing });
    return;
  }
  sendPdf(res, document, filename);
}

const NO_TRAINING = "No hay un plan de entrenamiento activo.";
const NO_MEAL = "No hay un plan alimenticio vigente.";

// Cliente: /client/pdf/...
export const clientPdfRouter = Router();
clientPdfRouter.use(requireRole("CLIENT"));
clientPdfRouter.get("/plan-entrenamiento", (req, res) =>
  respond(res, trainingPlanDocument(req.profile!.id), "plan-de-entrenamiento.pdf", NO_TRAINING),
);
clientPdfRouter.get("/plan-alimenticio", (req, res) =>
  respond(res, mealPlanDocument(req.profile!.id), "plan-alimenticio.pdf", NO_MEAL),
);

// Profesional: /professional/clients/:clientId/pdf/...
export const professionalPdfRouter = Router({ mergeParams: true });
professionalPdfRouter.get("/plan-entrenamiento", requireRole("COACH"), requireAssignedClient, (_req, res) =>
  respond(res, trainingPlanDocument(res.locals.clientId), "plan-de-entrenamiento.pdf", NO_TRAINING),
);
professionalPdfRouter.get("/plan-alimenticio", requireRole("NUTRITIONIST", "COACH"), requireAssignedClient, (_req, res) =>
  respond(res, mealPlanDocument(res.locals.clientId), "plan-alimenticio.pdf", NO_MEAL),
);

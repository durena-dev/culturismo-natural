import express from "express";
import { clerkMiddleware } from "@clerk/express";
import { requireRole } from "./auth";
import { leadsRouter } from "./routes/leads";
import { adminLeadsRouter } from "./routes/admin-leads";
import { invitationsRouter } from "./routes/invitations";
import { adminProfessionalsRouter } from "./routes/admin-professionals";
import { adminClientsRouter } from "./routes/admin-clients";
import { professionalRouter } from "./routes/professional";
import { clientSubscriptionRouter } from "./routes/client-subscription";
import { clientProfileRouter } from "./routes/client-profile";
import {
  clientTrainingPlanRouter,
  coachTrainingPlanRouter,
  exercisesRouter,
} from "./routes/training-plans";
import { clientMacroTargetRouter, professionalMacroTargetRouter } from "./routes/macro-targets";
import { clientMealPlanRouter, foodsRouter, professionalMealPlanRouter } from "./routes/meal-plans";
import { clientMealsRouter, nutritionistMealsRouter } from "./routes/meal-logs";
import {
  clientCheckInsRouter,
  professionalCheckInsRouter,
  professionalClientCheckInsRouter,
} from "./routes/check-ins";
import { conversationsRouter } from "./routes/messages";
import { appointmentsRouter, professionalAppointmentsRouter } from "./routes/appointments";
import { clientPdfRouter, professionalPdfRouter } from "./routes/pdfs";
import { checkInPhotosRouter, clientCheckInPhotosRouter } from "./routes/check-in-photos";
import { clientWorkoutsRouter, coachWorkoutsRouter } from "./routes/workouts";
import { stripeWebhookHandler } from "./routes/stripe-webhook";

const app = express();
const port = Number(process.env.PORT ?? 4000);

// Webhook de Stripe (RF-09). Va ANTES de express.json(): para verificar la firma
// necesita el cuerpo crudo, byte por byte como lo envió Stripe. Público, pero firmado.
app.post(
  "/stripe/webhook",
  express.raw({ type: "application/json" }),
  stripeWebhookHandler,
);

// Fotos del check-in (P16-3). Van ANTES de express.json(): el cuerpo es la imagen, no JSON.
// clerkMiddleware se aplica aquí también, porque requireRole lo necesita.
app.use("/client/check-ins/:checkInId/photos", clerkMiddleware(), clientCheckInPhotosRouter);

// Convierte el cuerpo JSON de la solicitud en req.body.
app.use(express.json());

// Lee el token de sesión de Clerk (Authorization: Bearer ...) en cada solicitud.
// No bloquea nada por sí solo: las rutas privadas usan requireRole.
app.use(clerkMiddleware());

// Pública (RNF-07).
app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Perfil de quien inició sesión. La web lo usa para llevar a cada rol a su panel (RF-05).
app.get("/me", requireRole(), (req, res) => {
  const { id, email, fullName, role } = req.profile!;
  res.json({ id, email, fullName, role });
});

// Públicas: solicitudes de acceso (RF-02).
app.use("/leads", leadsRouter);

// Canje de invitación (RF-04): validar es público; canjear exige sesión de Clerk.
app.use("/invitations", invitationsRouter);

// Solo ADMIN: gestión de solicitudes (RF-03).
app.use("/admin/leads", adminLeadsRouter);

// Solo ADMIN: coaches y nutricionistas (RF-10).
app.use("/admin/professionals", adminProfessionalsRouter);

// Solo ADMIN: clientes y sus asignaciones (RF-10).
app.use("/admin/clients", adminClientsRouter);

// Catálogo de ejercicios (P9): cualquier rol con sesión.
app.use("/exercises", exercisesRouter);

// Solo COACH: plan de entrenamiento de un cliente suyo (RF-13). Va antes de "/professional"
// para aplicar su propia regla de rol (el nutricionista no arma planes de entrenamiento).
app.use("/professional/clients/:clientId/training-plan", coachTrainingPlanRouter);

// Solo COACH: historial de entrenamientos de un cliente suyo (RF-16).
app.use("/professional/clients/:clientId/workouts", coachWorkoutsRouter);

// Nutricionista (define) y coach (consulta): meta de macronutrientes de un cliente suyo (RF-17).
app.use("/professional/clients/:clientId/macro-target", professionalMacroTargetRouter);

// Nutricionista (arma) y coach (consulta): plan alimenticio de un cliente suyo (RF-18).
app.use("/professional/clients/:clientId/meal-plan", professionalMealPlanRouter);

// Solo NUTRITIONIST: comidas y cumplimiento de un cliente suyo (RF-21).
app.use("/professional/clients/:clientId/meals", nutritionistMealsRouter);

// Coach y nutricionista: check-ins de un cliente suyo (RF-24), pendientes y comentarios (RF-25).
app.use("/professional/clients/:clientId/check-ins", professionalClientCheckInsRouter);
app.use("/professional/check-ins", professionalCheckInsRouter);

// Coach y nutricionista: agendar citas con un cliente suyo (RF-27).
app.use("/professional/clients/:clientId/appointments", professionalAppointmentsRouter);

// PDF de los planes de un cliente suyo (RF-22).
app.use("/professional/clients/:clientId/pdf", professionalPdfRouter);

// Catálogo de alimentos (P12): cualquier rol con sesión.
app.use("/foods", foodsRouter);

// Coach y nutricionista: solo sus clientes asignados (RF-10, RNF-02).
app.use("/professional", professionalRouter);

// Cliente: contratar y consultar su suscripción (RF-07, RF-08).
app.use("/client/subscription", clientSubscriptionRouter);

// Cliente: completar y editar su perfil (RF-11).
app.use("/client/profile", clientProfileRouter);

// Cliente: consultar su plan de entrenamiento activo (RF-14).
app.use("/client/training-plan", clientTrainingPlanRouter);

// Cliente: consultar su meta de macronutrientes vigente (RF-19).
app.use("/client/macro-target", clientMacroTargetRouter);

// Cliente: consultar su plan alimenticio vigente (RF-19).
app.use("/client/meal-plan", clientMealPlanRouter);

// Cliente: registrar comidas (exige suscripción activa) y ver totales y cumplimiento (RF-20, RF-21).
app.use("/client/meals", clientMealsRouter);

// Cliente: enviar su check-in semanal (exige suscripción activa) y ver su historial (RF-23, RF-24).
app.use("/client/check-ins", clientCheckInsRouter);

// Cliente y profesionales asignados: ver una foto de check-in (RF-23, RNF-05).
app.use("/check-in-photos", checkInPhotosRouter);

// Cliente, coach y nutricionista: mensajes entre el cliente y sus profesionales (RF-26).
app.use("/conversations", conversationsRouter);

// Participantes: agenda de citas y cambio de estado con transiciones válidas (RF-28).
app.use("/appointments", appointmentsRouter);

// Cliente: PDF de sus planes (RF-22).
app.use("/client/pdf", clientPdfRouter);

// Cliente: registrar entrenamientos (exige suscripción activa) y ver su historial (RF-15, RF-16).
app.use("/client/workouts", clientWorkoutsRouter);

// Último recurso: un error no previsto responde JSON sin detalles (Express 5 mandaba HTML con la pila).
app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("[api] Error no controlado:", error);
  if (!res.headersSent) res.status(500).json({ error: "Error interno. Intenta de nuevo." });
});

app.listen(port, () => {
  console.log(`API escuchando en http://localhost:${port}`);
});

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

// Coach y nutricionista: solo sus clientes asignados (RF-10, RNF-02).
app.use("/professional", professionalRouter);

// Cliente: contratar y consultar su suscripción (RF-07, RF-08).
app.use("/client/subscription", clientSubscriptionRouter);

// Cliente: completar y editar su perfil (RF-11).
app.use("/client/profile", clientProfileRouter);

app.listen(port, () => {
  console.log(`API escuchando en http://localhost:${port}`);
});

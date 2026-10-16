import express from "express";
import { clerkMiddleware } from "@clerk/express";
import { requireRole } from "./auth";

const app = express();
const port = Number(process.env.PORT ?? 4000);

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

app.listen(port, () => {
  console.log(`API escuchando en http://localhost:${port}`);
});

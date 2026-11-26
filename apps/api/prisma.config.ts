import path from "node:path";
import { config } from "dotenv";
import { defineConfig } from "prisma/config";

// El .env vive en la raíz del monorepo, no en apps/api.
// Con prisma.config.ts, Prisma ya no carga .env por su cuenta: lo hacemos aquí.
config({ path: path.resolve(__dirname, "../../.env") });

export default defineConfig({
  schema: path.join("prisma", "schema.prisma"),
  migrations: {
    path: path.join("prisma", "migrations"),
    // Datos iniciales (catálogo Exercise). También corre tras "prisma migrate reset".
    seed: "tsx --env-file=../../.env prisma/seed.ts",
  },
});

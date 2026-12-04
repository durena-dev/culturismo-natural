// Respaldo de la base de datos (RNF-13). Actividad P18-1.
// Uso (desde la raíz, con el contenedor culturismo_db encendido): pnpm db:backup
//
// Ejecuta pg_dump dentro del contenedor en formato personalizado (-Fc, comprimido; se restaura
// con pg_restore) y copia el archivo a la carpeta backups/ de la raíz, que Git ignora.
// El nombre lleva la fecha y la hora de Costa Rica: culturismo_AAAA-MM-DD_HHMMSS.dump
// No respalda las fotos de los check-ins (apps/api/uploads/): esa carpeta se copia aparte.
import { execFileSync } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";
import path from "node:path";

const CONTAINER = "culturismo_db";
const DB_USER = "culturismo";
const DB_NAME = "culturismo";

// pnpm corre el script desde apps/api; la carpeta de respaldos está en la raíz del repositorio.
const backupsDir = path.resolve(process.cwd(), "../../backups");

function docker(args: string[]) {
  return execFileSync("docker", args, { stdio: ["ignore", "pipe", "inherit"] }).toString();
}

function timestamp() {
  // sv-SE da "AAAA-MM-DD HH:MM:SS"; se fija la zona de Costa Rica para que coincida con la app.
  const text = new Date().toLocaleString("sv-SE", { timeZone: "America/Costa_Rica", hour12: false });
  return text.replace(" ", "_").replaceAll(":", "");
}

function main() {
  mkdirSync(backupsDir, { recursive: true });
  const fileName = `${DB_NAME}_${timestamp()}.dump`;
  const inContainer = `/tmp/${fileName}`;
  const local = path.join(backupsDir, fileName);

  console.log(`Respaldando la base "${DB_NAME}" del contenedor ${CONTAINER}...`);
  docker(["exec", CONTAINER, "pg_dump", "-U", DB_USER, "-d", DB_NAME, "-Fc", "-f", inContainer]);
  // docker cp copia el archivo tal cual (sin pasar por la consola, que en Windows dañaría los bytes).
  docker(["cp", `${CONTAINER}:${inContainer}`, local]);
  docker(["exec", CONTAINER, "rm", "-f", inContainer]);

  const kb = statSync(local).size / 1024;
  console.log(`Listo: backups/${fileName} (${kb.toFixed(1)} KB).`);
  console.log(`Para restaurarlo en una base de prueba: pnpm db:restore ${fileName} --db culturismo_prueba`);
}

try {
  main();
} catch (error) {
  console.error("No se pudo hacer el respaldo. ¿Está encendido el contenedor? (pnpm db:up)");
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}

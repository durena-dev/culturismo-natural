// Restauración de un respaldo de la base de datos (RNF-13). Actividad P18-1.
// Uso (desde la raíz, con el contenedor culturismo_db encendido):
//   pnpm db:restore <archivo> --db <base>   -> restaura en otra base (la crea si no existe)
//   pnpm db:restore <archivo> --confirmar   -> restaura sobre la base principal "culturismo"
// <archivo> es el nombre de un respaldo de backups/ (de pnpm db:backup) o una ruta a un .dump.
//
// Usa pg_restore con --clean --if-exists: borra y vuelve a crear cada tabla del respaldo, así que
// los datos que la base tenga y no estén en el respaldo se pierden. Por eso la base principal
// exige --confirmar. Antes de restaurar sobre ella conviene detener pnpm dev y hacer otro respaldo.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

const CONTAINER = "culturismo_db";
const DB_USER = "culturismo";
const MAIN_DB = "culturismo";

const backupsDir = path.resolve(process.cwd(), "../../backups");
// pnpm deja en INIT_CWD la carpeta desde donde se escribió el comando (normalmente la raíz).
const userDir = process.env.INIT_CWD ?? process.cwd();

function docker(args: string[]) {
  return execFileSync("docker", args, { stdio: ["ignore", "pipe", "inherit"] }).toString();
}

function findBackup(arg: string) {
  for (const candidate of [path.resolve(userDir, arg), path.join(backupsDir, arg)]) {
    if (existsSync(candidate)) return candidate;
  }
  return null;
}

function usage(message: string): never {
  console.error(message);
  console.error("Uso: pnpm db:restore <archivo> --db <base>   o   pnpm db:restore <archivo> --confirmar");
  process.exit(1);
}

function main() {
  const args = process.argv.slice(2);
  const confirm = args.includes("--confirmar");
  const dbIndex = args.indexOf("--db");
  const target = dbIndex >= 0 ? args[dbIndex + 1] : MAIN_DB;
  const fileArg = args.find((a, i) => !a.startsWith("--") && (dbIndex < 0 || i !== dbIndex + 1));

  if (!fileArg) usage("Falta el archivo del respaldo.");
  if (!target || !/^[a-z_][a-z0-9_]*$/.test(target)) {
    usage("El nombre de la base solo puede tener minúsculas, números y guion bajo.");
  }
  const file = findBackup(fileArg);
  if (!file) usage(`No se encontró el respaldo "${fileArg}" (ni en la carpeta actual ni en backups/).`);

  if (target === MAIN_DB && !confirm) {
    usage(
      `Esto reemplaza las tablas de la base principal "${MAIN_DB}" con las del respaldo.\n` +
        "Si es lo que quieres, repite el comando con --confirmar. Para probar, usa --db <otra base>.",
    );
  }

  const exists = docker([
    "exec", CONTAINER, "psql", "-U", DB_USER, "-d", MAIN_DB, "-tAc",
    `SELECT 1 FROM pg_database WHERE datname = '${target}'`,
  ]).trim() === "1";
  if (!exists) {
    console.log(`Creando la base "${target}"...`);
    docker(["exec", CONTAINER, "createdb", "-U", DB_USER, target]);
  }

  const inContainer = `/tmp/restaurar_${Date.now()}.dump`;
  docker(["cp", file, `${CONTAINER}:${inContainer}`]);
  console.log(`Restaurando ${path.basename(file)} en la base "${target}"...`);
  try {
    docker([
      "exec", CONTAINER, "pg_restore", "-U", DB_USER, "-d", target,
      "--clean", "--if-exists", "--no-owner", "--single-transaction", inContainer,
    ]);
  } finally {
    docker(["exec", CONTAINER, "rm", "-f", inContainer]);
  }

  const tables = docker([
    "exec", CONTAINER, "psql", "-U", DB_USER, "-d", target, "-tAc",
    "SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public'",
  ]).trim();
  console.log(`Listo: la base "${target}" tiene ${tables} tablas (27 del modelo más _prisma_migrations).`);
  if (target !== MAIN_DB) {
    console.log(`Para borrarla al terminar: docker exec ${CONTAINER} dropdb -U ${DB_USER} ${target}`);
  }
}

try {
  main();
} catch (error) {
  console.error("No se pudo restaurar el respaldo. ¿Está encendido el contenedor? (pnpm db:up)");
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}

// Solo para desarrollo: pone la misma contraseña a todas las cuentas de prueba (+clerk_test)
// que no son ADMIN, para no usar "¿Olvidaste tu contraseña?" en cada una.
// Uso (desde la raíz): pnpm dev:password "<contraseña>"
// La contraseña la elige quien lo corre; Clerk aplica sus reglas (mínimo 8 caracteres y
// rechaza contraseñas filtradas). El script nunca la muestra ni la guarda.
import { clerkClient } from "@clerk/express";
import { prisma } from "../src/db";

function clerkMessage(error: unknown) {
  const errors = (error as { errors?: { longMessage?: string; message?: string }[] }).errors;
  return errors?.[0]?.longMessage ?? errors?.[0]?.message ?? String(error);
}

async function main() {
  const password = process.argv[2];
  if (!password) {
    console.error('Uso: pnpm dev:password "<contraseña>"   (mínimo 8 caracteres)');
    process.exit(1);
  }

  const accounts = await prisma.profile.findMany({
    where: { role: { not: "ADMIN" }, email: { contains: "+clerk_test@" } },
    orderBy: [{ role: "asc" }, { fullName: "asc" }],
  });
  if (accounts.length === 0) {
    console.log("No hay cuentas de prueba (+clerk_test). Créalas con: pnpm dev:reset --confirmar");
    return;
  }

  for (const account of accounts) {
    try {
      await clerkClient.users.updateUser(account.clerkUserId, { password });
      console.log(`  Lista: ${account.fullName} (${account.role}) ${account.email}`);
    } catch (error) {
      console.error(`  Error en ${account.email}: ${clerkMessage(error)}`);
      process.exitCode = 1;
    }
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

// Solo para desarrollo: crea o actualiza el Profile de un usuario que ya existe en Clerk.
// Uso (desde la raíz): pnpm dev:profile <clerk_user_id> <CLIENT|COACH|NUTRITIONIST|ADMIN>
// El correo y el nombre se leen de Clerk. Volver a correrlo con otro rol cambia el rol.
import { clerkClient } from "@clerk/express";
import { Role } from "@prisma/client";
import { prisma } from "../src/db";

async function main() {
  const [clerkUserId, roleArg] = process.argv.slice(2);
  const roles = Object.values(Role);
  if (!clerkUserId || !roles.includes(roleArg as Role)) {
    console.error(
      `Uso: pnpm dev:profile <clerk_user_id> <${roles.join("|")}>`,
    );
    process.exit(1);
  }
  const role = roleArg as Role;

  const user = await clerkClient.users
    .getUser(clerkUserId)
    .catch(() => null);
  if (!user) {
    console.error(
      `No existe en Clerk un usuario con id "${clerkUserId}". Cópialo de la página /app o del panel de Clerk (Users).`,
    );
    process.exit(1);
  }
  const email = user.primaryEmailAddress?.emailAddress;
  if (!email) {
    console.error("El usuario de Clerk no tiene correo principal.");
    process.exit(1);
  }

  const profile = await prisma.profile.upsert({
    where: { clerkUserId },
    update: { role, isActive: true },
    create: {
      clerkUserId,
      email: email.toLowerCase(),
      fullName: user.fullName ?? email,
      role,
    },
  });
  console.log(`Perfil listo: ${profile.email} con rol ${profile.role}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

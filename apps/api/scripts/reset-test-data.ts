// Solo para desarrollo: borra clientes y profesionales (base, Clerk y suscripciones de prueba de
// Stripe) y crea cuentas de prueba nuevas. Conserva las cuentas ADMIN y los catálogos
// (Plan, Exercise, Food) y StripeEvent.
// Uso (desde la raíz):
//   pnpm dev:reset              -> solo muestra lo que se borraría (no cambia nada)
//   pnpm dev:reset --confirmar  -> borra y crea las cuentas de prueba
// Las cuentas nuevas usan correos +clerk_test y una contraseña aleatoria que nadie conoce:
// cada quien define la suya con "¿Olvidaste tu contraseña?" en /sign-in (código 424242).
import { randomBytes } from "node:crypto";
import { clerkClient } from "@clerk/express";
import { Role } from "@prisma/client";
import { prisma } from "../src/db";
import { getStripe } from "../src/stripe";

type TestUser = { key: string; fullName: string; email: string; role: Role };

const testUsers: TestUser[] = [
  { key: "coachA", fullName: "Andrés Coach", email: "coach.a+clerk_test@example.com", role: "COACH" },
  { key: "coachB", fullName: "Beatriz Coach", email: "coach.b+clerk_test@example.com", role: "COACH" },
  { key: "nutri", fullName: "Natalia Nutri", email: "nutri.a+clerk_test@example.com", role: "NUTRITIONIST" },
  { key: "clientA", fullName: "Laura Cliente", email: "cliente.a+clerk_test@example.com", role: "CLIENT" },
  { key: "clientB", fullName: "Mario Cliente", email: "cliente.b+clerk_test@example.com", role: "CLIENT" },
];

// Laura con Andrés y Natalia; Mario con Beatriz y Natalia. Así se prueba que
// Andrés ve a Laura pero no a Mario (RF-12, RNF-02).
const assignments: [client: string, professional: string][] = [
  ["clientA", "coachA"],
  ["clientA", "nutri"],
  ["clientB", "coachB"],
  ["clientB", "nutri"],
];

async function inventory() {
  const admins = await prisma.profile.findMany({ where: { role: "ADMIN" } });
  const others = await prisma.profile.findMany({
    where: { role: { not: "ADMIN" } },
    orderBy: { role: "asc" },
  });
  // Solo las cuentas de Clerk de los perfiles que se borran de ESTA base. No se tocan otras:
  // si dos personas comparten la aplicación de Clerk, las cuentas del otro siguen intactas.
  const otherClerkIds = new Set(others.map((p) => p.clerkUserId));
  const clerkUsers = otherClerkIds.size
    ? (await clerkClient.users.getUserList({ userId: [...otherClerkIds], limit: 500 })).data
    : [];
  const subscriptions = await prisma.subscription.findMany({
    where: { status: { in: ["ACTIVE", "PAST_DUE", "INCOMPLETE"] } },
  });
  const leads = await prisma.lead.count({ where: { profile: { is: null } } });
  const leadsOfOthers = await prisma.lead.count({ where: { profile: { role: { not: "ADMIN" } } } });
  return { admins, others, clerkUsers, subscriptions, leads: leads + leadsOfOthers };
}

async function deleteAll(inv: Awaited<ReturnType<typeof inventory>>) {
  // 1. Stripe (sandbox): cancelar suscripciones vigentes para que no sigan cobrando en pruebas.
  for (const sub of inv.subscriptions) {
    await getStripe()
      .subscriptions.cancel(sub.stripeSubscriptionId)
      .then(() => console.log(`  Stripe: cancelada ${sub.stripeSubscriptionId}`))
      .catch(() => console.log(`  Stripe: ${sub.stripeSubscriptionId} ya no existía o ya estaba cancelada`));
  }

  // 2. Base: todo en una transacción (si algo falla, no se borra nada), de hijos a padres.
  // Las tablas de los módulos B a D solo tienen datos de clientes y profesionales.
  const otherIds = inv.others.map((p) => p.id);
  await prisma.$transaction([
    prisma.message.deleteMany(),
    prisma.conversation.deleteMany(),
    prisma.appointment.deleteMany(),
    prisma.checkInComment.deleteMany(),
    prisma.checkInPhoto.deleteMany(),
    prisma.weeklyCheckIn.deleteMany(),
    prisma.mealLog.deleteMany(),
    prisma.mealPlanItem.deleteMany(),
    prisma.mealPlanMeal.deleteMany(),
    prisma.mealPlanDay.deleteMany(),
    prisma.mealPlan.deleteMany(),
    prisma.macroTarget.deleteMany(),
    prisma.workoutLogSet.deleteMany(),
    prisma.workoutLog.deleteMany(),
    prisma.trainingExercise.deleteMany(),
    prisma.trainingDay.deleteMany(),
    prisma.trainingPlan.deleteMany(),
    prisma.clientProfile.deleteMany(),
    prisma.subscription.deleteMany(),
    prisma.professionalAssignment.deleteMany(),
    prisma.professionalProfile.deleteMany(),
    prisma.profile.deleteMany({ where: { id: { in: otherIds } } }),
    // Solicitudes: todas menos la que esté ligada a un ADMIN.
    prisma.lead.deleteMany({ where: { profile: { is: null } } }),
  ]);
  console.log(`  Base: ${otherIds.length} perfiles borrados con sus datos.`);

  // 3. Clerk: solo las cuentas de los perfiles borrados.
  for (const user of inv.clerkUsers) {
    await clerkClient.users.deleteUser(user.id);
    console.log(`  Clerk: borrada ${user.emailAddresses[0]?.emailAddress ?? user.id}`);
  }
}

async function createTestUsers() {
  const ids: Record<string, string> = {};
  for (const user of testUsers) {
    const [firstName, ...rest] = user.fullName.split(" ");
    const clerkUser = await clerkClient.users
      .createUser({
        emailAddress: [user.email],
        firstName,
        lastName: rest.join(" ") || undefined,
        password: randomBytes(24).toString("base64url"),
      })
      .catch((error) => {
        console.error(
          `  No se pudo crear ${user.email} en Clerk. Si ya existe, probablemente otra persona ` +
            "usa la misma aplicación de Clerk: cada quien debe tener la suya (docs/guia-colaboracion.md).",
        );
        throw error;
      });

    if (user.role === "CLIENT") {
      // Como si hubiera pasado por /aplicar y canjeado la invitación (RF-02 a RF-04).
      const now = new Date();
      const profile = await prisma.profile.create({
        data: {
          clerkUserId: clerkUser.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
          lead: {
            create: {
              fullName: user.fullName,
              email: user.email,
              whatsapp: "+506 8888 8888",
              goal: "Bajar grasa y ganar fuerza",
              experience: "Entreno en el gimnasio desde hace un año",
              availability: "Lunes, miércoles y viernes de 6 a 7 p. m.",
              injuries: user.key === "clientA" ? "Molestia leve en la rodilla derecha" : null,
              status: "APPROVED",
              approvedAt: now,
              redeemedAt: now,
            },
          },
        },
      });
      ids[user.key] = profile.id;
    } else {
      const profile = await prisma.profile.create({
        data: {
          clerkUserId: clerkUser.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
          professionalProfile: { create: {} },
        },
      });
      ids[user.key] = profile.id;
    }
    console.log(`  Creada: ${user.fullName} (${user.role}) ${user.email}`);
  }

  for (const [client, professional] of assignments) {
    const role = testUsers.find((u) => u.key === professional)!.role;
    await prisma.professionalAssignment.create({
      data: { clientId: ids[client], professionalId: ids[professional], professionalRole: role },
    });
  }
  console.log("  Asignaciones: Laura -> Andrés y Natalia; Mario -> Beatriz y Natalia.");
}

async function main() {
  const confirm = process.argv.includes("--confirmar");
  const inv = await inventory();
  if (inv.admins.length === 0) {
    console.error("No hay ninguna cuenta ADMIN: no se borra nada para no quedarse sin acceso.");
    process.exit(1);
  }

  console.log("Se conservan (ADMIN):");
  inv.admins.forEach((a) => console.log(`  ${a.fullName} <${a.email}>`));
  console.log("\nSe borrarían de la base (con sus asignaciones, suscripciones y datos):");
  inv.others.forEach((p) => console.log(`  ${p.role.padEnd(12)} ${p.fullName} <${p.email}>`));
  console.log(`  Solicitudes (Lead): ${inv.leads}`);
  console.log("\nSe borrarían de Clerk:");
  inv.clerkUsers.forEach((u) => console.log(`  ${u.emailAddresses[0]?.emailAddress ?? u.id}`));
  console.log("\nSe cancelarían en Stripe (sandbox):");
  inv.subscriptions.forEach((s) => console.log(`  ${s.stripeSubscriptionId} (${s.status})`));

  if (!confirm) {
    console.log("\nNo se cambió nada. Para hacerlo: pnpm dev:reset --confirmar");
    return;
  }

  console.log("\nBorrando...");
  await deleteAll(inv);
  console.log("\nCreando cuentas de prueba...");
  await createTestUsers();
  console.log('\nListo. Para entrar: /sign-in -> correo -> "¿Olvidaste tu contraseña?" -> código 424242.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

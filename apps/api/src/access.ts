import { prisma } from "./db";

// RF-06, RF-10, RNF-02: un profesional solo accede a los clientes que tiene asignados hoy.
// Toda ruta de profesional que reciba un clientId debe pasar por aquí antes de leer datos.
export async function hasActiveAssignment(
  professionalId: string,
  clientId: string,
): Promise<boolean> {
  const count = await prisma.professionalAssignment.count({
    where: { professionalId, clientId, endedAt: null },
  });
  return count > 0;
}

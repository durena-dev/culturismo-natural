import { z } from "zod";
import { addDays, isIsoDate, todayInCostaRica } from "../dates";

// Validadores de fechas compartidos por los registros del cliente (entrenamientos en P10,
// comidas en P13). Decisión del 26/11/2026, que P13 repite: no futuras ni de hace más de 30
// días, en la zona de Costa Rica. Sin rango, los historiales muestran las últimas 4 semanas.

export const MAX_DAYS_BACK = 30;
export const DEFAULT_HISTORY_DAYS = 28;

// Fecha "AAAA-MM-DD" de un registro. what: "entrenamientos", "comidas"...
export function recentDate(required: string, what: string) {
  return z
    .string({ error: required })
    .trim()
    .superRefine((text, ctx) => {
      if (!isIsoDate(text)) {
        ctx.addIssue({ code: "custom", message: "Elige una fecha válida" });
        return;
      }
      const today = todayInCostaRica();
      if (text > today) {
        ctx.addIssue({ code: "custom", message: "La fecha no puede ser futura" });
      } else if (text < addDays(today, -MAX_DAYS_BACK)) {
        ctx.addIssue({ code: "custom", message: `Solo puedes registrar ${what} de los últimos ${MAX_DAYS_BACK} días` });
      }
    });
}

// Rango del historial: ?desde=AAAA-MM-DD&hasta=AAAA-MM-DD.
export const historyQuerySchema = z
  .object({
    desde: z.string().optional(),
    hasta: z.string().optional(),
  })
  .transform((query, ctx) => {
    const hasta = query.hasta || todayInCostaRica();
    const desde = query.desde || addDays(hasta, -(DEFAULT_HISTORY_DAYS - 1));
    for (const [name, value] of [["desde", desde], ["hasta", hasta]] as const) {
      if (!isIsoDate(value)) {
        ctx.addIssue({ code: "custom", path: [name], message: "Usa una fecha válida (AAAA-MM-DD)" });
        return z.NEVER;
      }
    }
    if (desde > hasta) {
      ctx.addIssue({ code: "custom", path: ["desde"], message: "La fecha inicial no puede ser posterior a la final" });
      return z.NEVER;
    }
    return { desde, hasta };
  });

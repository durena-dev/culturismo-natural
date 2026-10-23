import { z } from "zod";

// Piezas de validación compartidas por los esquemas de la API (RNF-12).

export const OBLIGATORIO = "Este campo es obligatorio";

export const requiredText = (max: number) =>
  z
    .string({ error: OBLIGATORIO })
    .trim()
    .min(1, OBLIGATORIO)
    .max(max, `Máximo ${max} caracteres`);

// Un campo opcional vacío ("") se guarda como null.
export const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Máximo ${max} caracteres`)
    .optional()
    .transform((value) => value || null);

// Se guarda en minúsculas y sin espacios (modelo-datos.md, decisión 9).
export const email = z
  .string({ error: OBLIGATORIO })
  .trim()
  .toLowerCase()
  .pipe(z.email("Correo inválido").max(254, "Correo demasiado largo"));

// Formato propuesto en P4 (no definido en los requerimientos): dígitos, espacios, guiones,
// paréntesis y "+" al inicio; entre 8 y 15 dígitos (15 es el máximo internacional, E.164).
export const phone = requiredText(30)
  .regex(/^\+?[\d\s()-]+$/, "Usa solo números, espacios, guiones y + al inicio")
  .refine((value) => {
    const digits = value.replace(/\D/g, "").length;
    return digits >= 8 && digits <= 15;
  }, "Debe tener entre 8 y 15 dígitos");

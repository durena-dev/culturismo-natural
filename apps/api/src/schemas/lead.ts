import { z } from "zod";

// Validación de la solicitud de acceso (RF-02, RNF-12).
// Los largos máximos son una propuesta: los requerimientos no los definen.

const OBLIGATORIO = "Este campo es obligatorio";

const requiredText = (max: number) =>
  z
    .string({ error: OBLIGATORIO })
    .trim()
    .min(1, OBLIGATORIO)
    .max(max, `Máximo ${max} caracteres`);

// Un campo opcional vacío ("") se guarda como null.
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Máximo ${max} caracteres`)
    .optional()
    .transform((value) => value || null);

export const createLeadSchema = z.object({
  fullName: requiredText(120),
  // Se guarda en minúsculas y sin espacios (modelo-datos.md, decisión 9).
  email: z
    .string({ error: OBLIGATORIO })
    .trim()
    .toLowerCase()
    .pipe(z.email("Correo inválido").max(254, "Correo demasiado largo")),
  // Formato propuesto (no definido en los requerimientos): dígitos, espacios, guiones,
  // paréntesis y "+" al inicio; entre 8 y 15 dígitos (15 es el máximo internacional, E.164).
  whatsapp: requiredText(30)
    .regex(
      /^\+?[\d\s()-]+$/,
      "Usa solo números, espacios, guiones y + al inicio",
    )
    .refine((value) => {
      const digits = value.replace(/\D/g, "").length;
      return digits >= 8 && digits <= 15;
    }, "Debe tener entre 8 y 15 dígitos"),
  goal: requiredText(500),
  experience: requiredText(500),
  availability: requiredText(500),
  injuries: optionalText(1000),
  message: optionalText(1000),
});

export type CreateLeadInput = z.infer<typeof createLeadSchema>;

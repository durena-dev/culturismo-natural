import { z } from "zod";
import { localeNumber } from "./common";

// Validación del perfil del cliente (RF-11, RNF-12).
// Los rangos repiten los CHECK de la migración 2 (ClientProfile_height_cm_check y
// ClientProfile_weight_kg_check): la API da un mensaje claro y la base es la última barrera.
// Rangos, largos máximos, campos obligatorios y niveles de experiencia son propuestas de P8.
//
// Mensajes: cada error dice qué está mal y cómo corregirlo, con un ejemplo. Se revisa en
// orden (vacío → formato → unidades → rango) y la web muestra solo el primero.

// Altura o peso, con el estándar de números de la app (common.ts): "1.234,56", redondeado a
// 2 decimales. Primero se revisa el formato y después el rango, con un solo mensaje.
function measure(opts: {
  label: string; // "tu peso"
  unit: string; // "kg"
  min: number;
  max: number;
  example: string; // "62,5"
  // Detecta una confusión típica de unidades y explica cómo corregirla.
  hint?: (value: number) => string | undefined;
}) {
  const { label, unit, min, max, example, hint } = opts;
  return localeNumber(example, `Escribe ${label} en ${unit}`).pipe(
    z.number().superRefine((value, ctx) => {
      const message =
        hint?.(value) ??
        (value < min || value > max
          ? `Debe estar entre ${min} y ${max} ${unit}. Revisa que lo escribiste en ${unit}.`
          : undefined);
      if (message) ctx.addIssue({ code: "custom", message });
    }),
  );
}

// Texto que alguien escribe con sus palabras: no vale vacío ni solo signos o números ("...", "1").
function describedText(label: string, max: number) {
  return z
    .string({ error: `Escribe ${label}` })
    .trim()
    .min(1, `Escribe ${label}`)
    .min(3, `Cuéntanos un poco más sobre ${label} (al menos 3 letras)`)
    .max(max, `Usa como máximo ${max} caracteres`)
    .regex(/\p{L}/u, `Describe ${label} con palabras, no solo con números o signos`);
}

// Opcional: si se deja vacío se guarda null; si se escribe algo, debe tener sentido.
function optionalDescribedText(label: string, max: number) {
  return z
    .string()
    .trim()
    .max(max, `Usa como máximo ${max} caracteres`)
    .refine((value) => value === "" || /\p{L}/u.test(value), {
      message: `Describe ${label} con palabras, o deja el campo vacío si no tienes`,
    })
    .optional()
    .transform((value) => value || null);
}

// Se guardan estos códigos en experience_level (text); la web muestra el texto en español.
export const EXPERIENCE_LEVELS = ["BEGINNER", "INTERMEDIATE", "ADVANCED"] as const;

export const clientProfileSchema = z.object({
  heightCm: measure({
    label: "tu altura",
    unit: "cm",
    min: 100,
    max: 250,
    example: "172",
    // 1,72 en vez de 172: la escribió en metros.
    hint: (value) =>
      value >= 1 && value <= 2.5
        ? `Parece que la escribiste en metros. Escríbela en centímetros: ${Math.round(value * 100)}`
        : undefined,
  }),
  weightKg: measure({
    label: "tu peso",
    unit: "kg",
    min: 30,
    max: 300,
    example: "62,5",
  }),
  goal: describedText("tu meta", 500),
  experienceLevel: z.enum(EXPERIENCE_LEVELS, { error: "Elige tu nivel de experiencia de la lista" }),
  injuries: optionalDescribedText("tus lesiones", 1000),
  availability: describedText("tu disponibilidad", 500),
});

export type ClientProfileInput = z.infer<typeof clientProfileSchema>;

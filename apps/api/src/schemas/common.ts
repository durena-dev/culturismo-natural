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

// ─── Estándar de números (docs/guia-estilos.md, sección 6.1) ─────────────
// Punto para miles, coma para decimales y redondeo a 2 decimales: "1.234,567" → 1234.57.
// Los miles son opcionales ("1234,5" también vale), pero si hay puntos deben separar grupos
// de 3 cifras: "62.5" se rechaza, porque el punto no es decimal en esta app.
const LOCALE_NUMBER = /^(\d{1,3}(\.\d{3})+|\d+)(,\d+)?$/;

export const roundTo2 = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

// Número escrito con el estándar. example: cómo se ve uno válido en el mensaje ("62,5").
// Devuelve el número ya redondeado, o un mensaje que dice qué corregir.
export function parseLocaleNumber(
  text: string,
  example: string,
): { ok: true; value: number } | { ok: false; message: string } {
  const value = text.trim();
  if (value.startsWith("-")) {
    return { ok: false, message: "No puede ser un número negativo" };
  }
  if (!LOCALE_NUMBER.test(value)) {
    if (/^[\d.,]+$/.test(value) && value.includes(".") && !value.includes(",")) {
      return {
        ok: false,
        message: `El punto solo separa miles (1.250). Para los decimales usa coma: ${example}`,
      };
    }
    return {
      ok: false,
      message: `Escribe solo números: punto para miles y coma para decimales (por ejemplo ${example})`,
    };
  }
  return { ok: true, value: roundTo2(Number(value.replace(/\./g, "").replace(",", "."))) };
}

// Campo numérico de la API: acepta número de JSON (62.5) o texto con el estándar ("62,5").
// required: mensaje cuando viene vacío.
export const localeNumber = (example: string, required: string) =>
  z
    .union([z.number(), z.string()], { error: required })
    .transform((input, ctx) => {
      if (typeof input === "number") {
        if (!Number.isFinite(input)) {
          ctx.addIssue({ code: "custom", message: required });
          return z.NEVER;
        }
        return roundTo2(input);
      }
      if (input.trim() === "") {
        ctx.addIssue({ code: "custom", message: required });
        return z.NEVER;
      }
      const parsed = parseLocaleNumber(input, example);
      if (!parsed.ok) {
        ctx.addIssue({ code: "custom", message: parsed.message });
        return z.NEVER;
      }
      return parsed.value;
    });

// ---------------------------------------------------------------------------------------
// Piezas con mensajes que nombran el campo (desde P9). Se usan en formularios con listas,
// donde cada error se muestra junto a su campo.

// Entero escrito en un formulario: llega como número o como texto ("12").
// Si optional y viene vacío, queda null.
export function integerField(opts: { label: string; min: number; max: number; optional?: boolean }) {
  const { label, min, max, optional = false } = opts;
  const range = `Escribe ${label} como un número entero entre ${min} y ${max}`;
  return z
    .union([z.number(), z.string(), z.null()])
    // .optional() antes del transform: en Zod 4 un campo que no viene en el JSON solo se
    // acepta si el esquema es opcional; así llega como undefined y se decide abajo.
    .optional()
    .transform((input, ctx) => {
      const text = typeof input === "number" ? String(input) : (input ?? "").trim();
      if (text === "") {
        if (optional) return null;
        ctx.addIssue({ code: "custom", message: `Escribe ${label}` });
        return z.NEVER;
      }
      if (!/^\d+$/.test(text)) {
        ctx.addIssue({ code: "custom", message: `${range}, sin decimales ni letras` });
        return z.NEVER;
      }
      const value = Number(text);
      if (value < min || value > max) {
        ctx.addIssue({ code: "custom", message: range });
        return z.NEVER;
      }
      return value;
    });
}

// Texto obligatorio con largo máximo y mensajes que nombran el campo ("Escribe el título del plan").
export function labeledText(label: string, max: number) {
  return z
    .string({ error: `Escribe ${label}` })
    .trim()
    .min(1, `Escribe ${label}`)
    .max(max, `Usa como máximo ${max} caracteres en ${label}`);
}

// Texto opcional: vacío o ausente queda null.
export function labeledOptionalText(label: string, max: number) {
  return z
    .string()
    .trim()
    .max(max, `Usa como máximo ${max} caracteres en ${label}`)
    .nullish()
    .transform((text) => (text ? text : null));
}

// Números enteros (calorías): con coma no hay entero posible. Sin esta revisión, "10,000" (mil con
// coma por error) se leía como 10 y pasaba como entero. QA del 8/12/2026.
export function wholeNumberText(message: string) {
  return z
    .union([z.number(), z.string()])
    .refine((value) => typeof value !== "string" || !value.includes(","), { message });
}

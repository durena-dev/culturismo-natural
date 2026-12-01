import PdfPrinter from "pdfmake";
import type { Content, TDocumentDefinitions, TableCell } from "pdfmake/interfaces";
import type { Response } from "express";
import { findActivePlan as findTrainingPlan, toTrainingPlanDto } from "./routes/training-plans";
import { findActivePlan as findMealPlan, toMealPlanDto } from "./routes/meal-plans";
import { prisma } from "./db";

// PDF del plan de entrenamiento y del plan alimenticio (RF-22). Actividad P14-1.
// Decisión del 1/12/2026: pdfmake en la API, donde están los datos y los permisos.
// Se usan las fuentes estándar del PDF (Helvetica): no hay que cargar archivos de fuentes y
// cubren el español (tildes, ñ, ¿, ¡). Mismos datos y formato de números que en pantalla.

const printer = new PdfPrinter({
  Helvetica: {
    normal: "Helvetica",
    bold: "Helvetica-Bold",
    italics: "Helvetica-Oblique",
    bolditalics: "Helvetica-BoldOblique",
  },
});

const PRIMARY = "#104E62"; // primary-700 de la guía de estilos
const ACCENT = "#F2711C"; // accent-500
const MUTED = "#5F6B70";

// Estándar de números (guía de estilos, 6.1): punto de miles, coma decimal, 2 decimales.
export function formatNumber(value: number, decimals = 2) {
  const [int, dec] = value.toFixed(decimals).split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return dec ? `${grouped},${dec}` : grouped;
}
const kcal = (value: number) => formatNumber(Math.round(value), 0);

const longDate = new Intl.DateTimeFormat("es-CR", { dateStyle: "long", timeZone: "America/Costa_Rica" });

function header(title: string, subtitle: string, details: string[]): Content[] {
  return [
    { text: "CULTURISMO NATURAL", color: ACCENT, bold: true, fontSize: 10, characterSpacing: 1 },
    { text: title, color: PRIMARY, bold: true, fontSize: 20, margin: [0, 4, 0, 2] },
    { text: subtitle, bold: true, fontSize: 12, margin: [0, 0, 0, 4] },
    ...details.map((line) => ({ text: line, color: MUTED, fontSize: 9 }) as Content),
    { canvas: [{ type: "line", x1: 0, y1: 6, x2: 515, y2: 6, lineWidth: 1, lineColor: PRIMARY }], margin: [0, 0, 0, 10] },
  ];
}

function baseDocument(content: Content[], title: string): TDocumentDefinitions {
  return {
    info: { title, author: "Culturismo Natural" },
    pageSize: "LETTER",
    pageMargins: [48, 48, 48, 56],
    defaultStyle: { font: "Helvetica", fontSize: 10, lineHeight: 1.2 },
    content,
    footer: (page, pages) => ({
      text: `Generado el ${longDate.format(new Date())} · Página ${page} de ${pages}`,
      alignment: "center",
      color: MUTED,
      fontSize: 8,
      margin: [0, 16, 0, 0],
    }),
  };
}

const headerCell = (text: string): TableCell => ({ text, bold: true, color: "white", fillColor: PRIMARY });

async function clientName(clientId: string) {
  const client = await prisma.profile.findUnique({ where: { id: clientId }, select: { fullName: true } });
  return client?.fullName ?? "";
}

function formatRest(seconds: number | null) {
  if (seconds == null) return "—";
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return rest === 0 ? `${minutes} min` : `${minutes} min ${rest} s`;
}

// Documento del plan de entrenamiento activo; null si el cliente no tiene plan.
export async function trainingPlanDocument(clientId: string) {
  const row = await findTrainingPlan(clientId);
  if (!row) return null;
  const plan = toTrainingPlanDto(row);
  const content: Content[] = header("Plan de entrenamiento", plan.title, [
    `Cliente: ${await clientName(clientId)}`,
    `Preparado por ${plan.coachName} el ${longDate.format(plan.createdAt)}`,
  ]);
  if (plan.notes) content.push({ text: plan.notes, margin: [0, 0, 0, 10] });
  for (const day of plan.days) {
    content.push({ text: `Día ${day.position}: ${day.name}`, color: PRIMARY, bold: true, fontSize: 13, margin: [0, 8, 0, 4] });
    if (day.notes) content.push({ text: day.notes, color: MUTED, margin: [0, 0, 0, 4] });
    content.push({
      table: {
        headerRows: 1,
        widths: [16, "*", 40, 50, 28, 50, 40],
        body: [
          ["#", "Ejercicio", "Series", "Reps", "RIR", "Descanso", "Tempo"].map(headerCell),
          ...day.exercises.map((item) => [
            String(item.position),
            { stack: [item.exerciseName, ...(item.notes ? [{ text: item.notes, color: MUTED, fontSize: 8 }] : [])] },
            String(item.sets),
            item.reps,
            item.rir == null ? "—" : String(item.rir),
            formatRest(item.restSeconds),
            item.tempo ?? "—",
          ]),
        ],
      },
      layout: "lightHorizontalLines",
      margin: [0, 0, 0, 6],
    });
  }
  return baseDocument(content, `Plan de entrenamiento - ${plan.title}`);
}

const mealTypeLabels: Record<string, string> = { BREAKFAST: "Desayuno", LUNCH: "Almuerzo", DINNER: "Cena", SNACK: "Merienda" };
const dayLabels = ["", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

// Documento del plan alimenticio vigente (con la meta vigente, si hay); null si no tiene plan.
export async function mealPlanDocument(clientId: string) {
  const row = await findMealPlan(clientId);
  if (!row) return null;
  const plan = toMealPlanDto(row);
  const target = await prisma.macroTarget.findFirst({ where: { clientId, isActive: true } });
  const content: Content[] = header("Plan alimenticio", plan.title, [
    `Cliente: ${await clientName(clientId)}`,
    `Preparado por ${plan.nutritionistName} el ${longDate.format(plan.createdAt)}`,
    target
      ? `Meta diaria: ${kcal(target.calories)} kcal · proteína ${formatNumber(Number(target.proteinG))} g · carbohidratos ${formatNumber(Number(target.carbsG))} g · grasas ${formatNumber(Number(target.fatG))} g`
      : "Meta diaria: sin definir",
  ]);
  if (plan.notes) content.push({ text: plan.notes, margin: [0, 0, 0, 10] });
  for (const day of plan.days) {
    const title = plan.days.length === 1 ? (day.name ?? "Todos los días") : (day.name ?? dayLabels[day.dayNumber]);
    content.push({ text: title, color: PRIMARY, bold: true, fontSize: 13, margin: [0, 8, 0, 2] });
    content.push({
      text: `Total del día: ${kcal(day.totals.calories)} kcal · P ${formatNumber(day.totals.proteinG)} g · C ${formatNumber(day.totals.carbsG)} g · G ${formatNumber(day.totals.fatG)} g`,
      color: MUTED,
      fontSize: 9,
      margin: [0, 0, 0, 4],
    });
    const body: TableCell[][] = [["Comida", "Alimento", "Porciones", "kcal"].map(headerCell)];
    for (const meal of day.meals) {
      meal.items.forEach((item, index) => {
        body.push([
          index === 0 ? { text: mealTypeLabels[meal.mealType] ?? meal.mealType, bold: true } : "",
          { stack: [item.food.name, ...(item.notes ? [{ text: item.notes, color: MUTED, fontSize: 8 }] : [])] },
          `${formatNumber(item.quantity)} × ${formatNumber(item.food.servingSize, Number.isInteger(item.food.servingSize) ? 0 : 2)} ${item.food.servingUnit}`,
          { text: kcal(item.totals.calories), alignment: "right" },
        ]);
      });
    }
    content.push({ table: { headerRows: 1, widths: [70, "*", 110, 40], body }, layout: "lightHorizontalLines", margin: [0, 0, 0, 6] });
  }
  return baseDocument(content, `Plan alimenticio - ${plan.title}`);
}

// Arma el PDF en memoria y lo manda como descarga.
export function sendPdf(res: Response, document: TDocumentDefinitions, filename: string) {
  const pdf = printer.createPdfKitDocument(document);
  const chunks: Buffer[] = [];
  pdf.on("data", (chunk: Buffer) => chunks.push(chunk));
  pdf.on("end", () => {
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.send(Buffer.concat(chunks));
  });
  pdf.end();
}

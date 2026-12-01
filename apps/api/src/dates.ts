// Fechas de calendario (columnas `date`, sin hora) en la zona de Costa Rica.
// "Hoy" depende de la zona: a las 7 p. m. del 26 en Costa Rica ya es 27 en UTC.

export const APP_TIME_ZONE = "America/Costa_Rica";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

// Hoy en Costa Rica como "AAAA-MM-DD" (el formato en-CA ya es año-mes-día).
export function todayInCostaRica(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: APP_TIME_ZONE }).format(now);
}

// true si el texto es una fecha real "AAAA-MM-DD" (rechaza "2026-02-30").
export function isIsoDate(text: string) {
  if (!ISO_DATE.test(text)) return false;
  const date = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === text;
}

// Suma (o resta) días a una fecha "AAAA-MM-DD".
export function addDays(isoDate: string, days: number) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

// Para Prisma: una columna `date` se guarda y se lee como Date a medianoche UTC.
export const toDbDate = (isoDate: string) => new Date(`${isoDate}T00:00:00Z`);
export const fromDbDate = (date: Date) => date.toISOString().slice(0, 10);

// Lunes de la semana de una fecha "AAAA-MM-DD" (la semana va de lunes a domingo, RF-23).
export function mondayOf(isoDate: string) {
  const day = new Date(`${isoDate}T00:00:00Z`).getUTCDay(); // 0 = domingo
  return addDays(isoDate, -((day + 6) % 7));
}

// "AAAA-MM-DDTHH:mm" (hora de Costa Rica, como la manda un <input type="datetime-local">) o una
// fecha ISO con zona → Date. Costa Rica está en UTC−6 todo el año (no tiene horario de verano).
// Devuelve null si el texto no es una fecha válida.
export function parseCostaRicaDateTime(text: string) {
  const local = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(text);
  const date = new Date(local ? `${text}${text.length === 16 ? ":00" : ""}-06:00` : text);
  return Number.isNaN(date.getTime()) ? null : date;
}

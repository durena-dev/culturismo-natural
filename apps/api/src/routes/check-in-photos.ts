import express, { Router, type NextFunction, type Request, type Response } from "express";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { z } from "zod";
import { prisma } from "../db";
import { requireRole } from "../auth";
import { hasActiveAssignment } from "../access";
import { requireActiveSubscription } from "../subscription";

// Fotos del check-in (RF-23). Actividad P16-3.
// Decisión del 1/12/2026: los archivos van en una carpeta local de la API (apps/api/uploads,
// fuera de Git); la base solo guarda la referencia (storage_key). Son fotos corporales, datos
// sensibles (RNF-05): nunca son públicas, la API las entrega solo al cliente dueño y a sus
// profesionales asignados. Para un despliegue real habría que pasar a un servicio de archivos.
// Hasta 3 fotos por check-in (frente, lado o espalda), JPG, PNG o WEBP de hasta 5 MB.

export const UPLOADS_DIR = path.resolve(process.cwd(), "uploads", "check-ins");
const MAX_BYTES = 5 * 1024 * 1024;
const MAX_PHOTOS = 3;
const ANGLES = ["frente", "lado", "espalda"] as const;

// El tipo real se revisa por los primeros bytes del archivo, no por lo que diga el navegador.
function detectImage(data: Buffer): { ext: string; mime: string } | null {
  if (data.length > 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return { ext: "jpg", mime: "image/jpeg" };
  if (data.length > 8 && data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { ext: "png", mime: "image/png" };
  if (data.length > 12 && data.subarray(0, 4).toString("ascii") === "RIFF" && data.subarray(8, 12).toString("ascii") === "WEBP") return { ext: "webp", mime: "image/webp" };
  return null;
}

// Lee el cuerpo como bytes (cualquier tipo: luego se revisa por el contenido) y traduce el
// error de tamaño a un mensaje claro.
const rawBody = express.raw({ type: () => true, limit: MAX_BYTES });
function readImage(req: Request, res: Response, next: NextFunction) {
  rawBody(req, res, (error?: unknown) => {
    if (error && (error as { type?: string }).type === "entity.too.large") {
      res.status(413).json({ error: "La foto pesa más de 5 MB. Usa una más liviana." });
      return;
    }
    next(error);
  });
}

// ---------------------------------------------------------------------------------------
// Cliente: subir y borrar fotos de su check-in. /client/check-ins/:checkInId/photos
export const clientCheckInPhotosRouter = Router({ mergeParams: true });
clientCheckInPhotosRouter.use(requireRole("CLIENT"));

async function ownCheckIn(req: Request) {
  const id = z.uuid().safeParse(req.params.checkInId);
  if (!id.success) return null;
  const checkIn = await prisma.weeklyCheckIn.findUnique({ where: { id: id.data }, include: { photos: true } });
  return checkIn && checkIn.clientId === req.profile!.id ? checkIn : null;
}

clientCheckInPhotosRouter.post("/", requireActiveSubscription, readImage, async (req, res) => {
  const checkIn = await ownCheckIn(req);
  if (!checkIn) {
    res.status(403).json({ error: "Acceso denegado" });
    return;
  }
  const angle = z.enum(ANGLES, { error: "Elige el ángulo: frente, lado o espalda" }).safeParse(req.query.angulo);
  if (!angle.success) {
    res.status(400).json({ error: "Datos inválidos", fieldErrors: { angle: ["Elige el ángulo: frente, lado o espalda"] } });
    return;
  }
  if (checkIn.photos.length >= MAX_PHOTOS) {
    res.status(409).json({ error: `Un check-in puede tener como máximo ${MAX_PHOTOS} fotos. Borra una para subir otra.` });
    return;
  }
  const data = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
  if (data.length === 0) {
    res.status(400).json({ error: "Elige una foto." });
    return;
  }
  const image = detectImage(data);
  if (!image) {
    res.status(415).json({ error: "El archivo no es una foto JPG, PNG o WEBP." });
    return;
  }
  // Nombre aleatorio: no revela nada del cliente ni se puede adivinar.
  const storageKey = `${checkIn.id}/${randomUUID()}.${image.ext}`;
  await mkdir(path.join(UPLOADS_DIR, checkIn.id), { recursive: true });
  await writeFile(path.join(UPLOADS_DIR, storageKey), data);
  const photo = await prisma.checkInPhoto.create({
    data: { checkInId: checkIn.id, storageKey, angle: angle.data },
    select: { id: true, angle: true, createdAt: true },
  });
  res.status(201).json(photo);
});

clientCheckInPhotosRouter.delete("/:photoId", async (req, res) => {
  const checkIn = await ownCheckIn(req);
  const photo = checkIn?.photos.find((p) => p.id === req.params.photoId);
  if (!checkIn || !photo) {
    res.status(403).json({ error: "Acceso denegado" });
    return;
  }
  await prisma.checkInPhoto.delete({ where: { id: photo.id } });
  await unlink(path.join(UPLOADS_DIR, photo.storageKey)).catch(() => {});
  res.status(204).end();
});

// ---------------------------------------------------------------------------------------
// Ver una foto: el cliente dueño o un profesional asignado a él. /check-in-photos/:photoId
export const checkInPhotosRouter = Router();
checkInPhotosRouter.use(requireRole("CLIENT", "COACH", "NUTRITIONIST"));

checkInPhotosRouter.get("/:photoId", async (req, res) => {
  const me = req.profile!;
  const id = z.uuid().safeParse(req.params.photoId);
  const photo = id.success
    ? await prisma.checkInPhoto.findUnique({ where: { id: id.data }, include: { checkIn: { select: { clientId: true } } } })
    : null;
  const allowed =
    photo &&
    (me.role === "CLIENT" ? photo.checkIn.clientId === me.id : await hasActiveAssignment(me.id, photo.checkIn.clientId));
  // 403 también si no existe, para no revelar nada.
  if (!photo || !allowed) {
    res.status(403).json({ error: "Acceso denegado" });
    return;
  }
  // La ruta sale de la base, pero igual se comprueba que quede dentro de la carpeta.
  const file = path.resolve(UPLOADS_DIR, photo.storageKey);
  if (!file.startsWith(UPLOADS_DIR + path.sep)) {
    res.status(403).json({ error: "Acceso denegado" });
    return;
  }
  const data = await readFile(file).catch(() => null);
  const image = data && detectImage(data);
  if (!data || !image) {
    res.status(404).json({ error: "No se encontró la foto." });
    return;
  }
  res.setHeader("Content-Type", image.mime);
  res.setHeader("Cache-Control", "private, no-store");
  res.send(data);
});

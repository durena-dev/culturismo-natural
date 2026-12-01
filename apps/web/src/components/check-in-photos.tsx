"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { ui } from "@/components/ui";
import { photoAngleLabels, type CheckInPhoto } from "@/lib/check-in";

// Fotos de un check-in (RF-23, P16-3). Todos ven las miniaturas (la API decide quién puede);
// el cliente dueño, además, sube hasta 3 (frente, lado, espalda) y borra las suyas.
// Las imágenes pasan por /api/check-in-photos/:id, que agrega el token: nunca son públicas.

const MAX_PHOTOS = 3;
const MAX_BYTES = 5 * 1024 * 1024;

export function CheckInPhotos({
  checkInId,
  photos,
  editable = false,
}: {
  checkInId: string;
  photos: CheckInPhoto[];
  editable?: boolean;
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [angle, setAngle] = useState("frente");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (!editable && photos.length === 0) return null;

  const upload = () => {
    const file = fileRef.current?.files?.[0];
    setError(null);
    if (!file) {
      setError("Elige una foto.");
      return;
    }
    // Revisión rápida en el navegador; la que vale es la de la API.
    if (file.size > MAX_BYTES) {
      setError("La foto pesa más de 5 MB. Usa una más liviana.");
      return;
    }
    startTransition(async () => {
      const res = await fetch(`/api/check-ins/${checkInId}/photos?angulo=${angle}`, {
        method: "POST",
        headers: { "Content-Type": file.type || "application/octet-stream" },
        body: file,
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.fieldErrors?.angle?.[0] ?? data.error ?? "No se pudo subir la foto.");
        return;
      }
      if (fileRef.current) fileRef.current.value = "";
      router.refresh();
    });
  };

  const remove = (photoId: string) => {
    if (!window.confirm("¿Borrar esta foto?")) return;
    startTransition(async () => {
      const res = await fetch(`/api/check-ins/${checkInId}/photos/${photoId}`, { method: "DELETE" });
      if (!res.ok) setError("No se pudo borrar la foto.");
      router.refresh();
    });
  };

  return (
    <div className="mt-4">
      <p className="text-sm font-semibold text-neutral-700">Fotos</p>
      {photos.length > 0 && (
        <ul className="mt-2 grid grid-cols-3 gap-2 sm:max-w-md">
          {photos.map((photo) => (
            <li key={photo.id} className="flex flex-col gap-1">
              <a href={`/api/check-in-photos/${photo.id}`} target="_blank" rel="noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element -- imagen privada servida por la API, sin optimizador */}
                <img
                  src={`/api/check-in-photos/${photo.id}`}
                  alt={`Foto de ${photoAngleLabels[photo.angle ?? ""] ?? "progreso"}`}
                  className="aspect-[3/4] w-full rounded-lg border border-neutral-200 object-cover"
                />
              </a>
              <span className="text-xs text-neutral-600">{photoAngleLabels[photo.angle ?? ""] ?? "Foto"}</span>
              {editable && (
                <button type="button" disabled={pending} onClick={() => remove(photo.id)} className="self-start text-xs font-semibold text-danger underline">
                  Borrar
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {editable && photos.length < MAX_PHOTOS && (
        <div className="mt-3 grid gap-2 sm:flex sm:flex-wrap sm:items-end">
          <div>
            <label htmlFor={`${checkInId}-angle`} className="mb-1 block text-sm font-semibold text-neutral-700">
              Ángulo:
            </label>
            <select id={`${checkInId}-angle`} value={angle} onChange={(event) => setAngle(event.target.value)} className={ui.input}>
              {Object.entries(photoAngleLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-0">
            <label htmlFor={`${checkInId}-file`} className="mb-1 block text-sm font-semibold text-neutral-700">
              Foto (JPG, PNG o WEBP, hasta 5 MB):
            </label>
            <input id={`${checkInId}-file`} ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm" />
          </div>
          <button type="button" disabled={pending} onClick={upload} className={ui.btnSecondary}>
            {pending ? "Subiendo..." : "Subir foto"}
          </button>
        </div>
      )}
      {editable && <p className="mt-1 text-xs text-neutral-500">Solo las ven tu coach y tu nutricionista.</p>}
      {error && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

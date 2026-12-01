import { NextResponse } from "next/server";
import { apiFetch } from "@/lib/api";

// Ver una foto del check-in (P16-3). La API la entrega solo al cliente dueño y a sus
// profesionales asignados; esta ruta agrega el token y devuelve la imagen. No se guarda en
// caché: son datos de salud (RNF-05).
export async function GET(_request: Request, { params }: { params: Promise<{ photoId: string }> }) {
  const { photoId } = await params;
  const res = await apiFetch(`/check-in-photos/${encodeURIComponent(photoId)}`);
  if (!res.ok) {
    return NextResponse.json(await res.json().catch(() => ({})), { status: res.status });
  }
  return new NextResponse(await res.arrayBuffer(), {
    headers: {
      "Content-Type": res.headers.get("content-type") ?? "application/octet-stream",
      "Cache-Control": "private, no-store",
    },
  });
}

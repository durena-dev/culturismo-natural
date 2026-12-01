import { NextResponse } from "next/server";
import { apiFetch } from "@/lib/api";

// Borrar una foto del check-in (P16-3). Solo el cliente dueño (lo comprueba la API).
export async function DELETE(_request: Request, { params }: { params: Promise<{ checkInId: string; photoId: string }> }) {
  const { checkInId, photoId } = await params;
  const res = await apiFetch(`/client/check-ins/${encodeURIComponent(checkInId)}/photos/${encodeURIComponent(photoId)}`, { method: "DELETE" });
  if (res.status === 204) return new NextResponse(null, { status: 204 });
  return NextResponse.json(await res.json().catch(() => ({})), { status: res.status });
}

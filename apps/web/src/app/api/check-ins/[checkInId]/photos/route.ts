import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { API_URL } from "@/lib/api";

// Subir una foto del check-in (RF-23, P16-3). Reenvía la imagen tal cual a la API con el
// token de la sesión; la API revisa dueño, suscripción, tipo real, tamaño y máximo de 3.
export async function POST(request: NextRequest, { params }: { params: Promise<{ checkInId: string }> }) {
  const { checkInId } = await params;
  const angle = request.nextUrl.searchParams.get("angulo") ?? "";
  const { getToken } = await auth();
  const res = await fetch(`${API_URL}/client/check-ins/${encodeURIComponent(checkInId)}/photos?angulo=${encodeURIComponent(angle)}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${await getToken()}`,
      "Content-Type": request.headers.get("content-type") ?? "application/octet-stream",
    },
    body: await request.arrayBuffer(),
    cache: "no-store",
  });
  return NextResponse.json(await res.json().catch(() => ({})), { status: res.status });
}

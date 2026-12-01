import { NextResponse, type NextRequest } from "next/server";
import { apiFetch } from "@/lib/api";

// Puente entre la conversación ("use client") y la API (RF-26). El navegador no habla con la
// API directamente: esta ruta de Next corre en el servidor, agrega el token de la sesión de
// Clerk (apiFetch) y devuelve la respuesta tal cual. La API hace todas las comprobaciones.

type Params = { params: Promise<{ otherId: string }> };

export async function GET(request: NextRequest, { params }: Params) {
  const { otherId } = await params;
  const before = request.nextUrl.searchParams.get("antes");
  const query = before ? `?antes=${encodeURIComponent(before)}` : "";
  const res = await apiFetch(`/conversations/${encodeURIComponent(otherId)}/messages${query}`);
  return NextResponse.json(await res.json().catch(() => ({})), { status: res.status });
}

export async function POST(request: NextRequest, { params }: Params) {
  const { otherId } = await params;
  const body = await request.json().catch(() => ({}));
  const res = await apiFetch(`/conversations/${encodeURIComponent(otherId)}/messages`, {
    method: "POST",
    body: { body: typeof body?.body === "string" ? body.body : "" },
  });
  return NextResponse.json(await res.json().catch(() => ({})), { status: res.status });
}

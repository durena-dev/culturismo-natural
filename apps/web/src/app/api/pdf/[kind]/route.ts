import { NextResponse, type NextRequest } from "next/server";
import { apiFetch } from "@/lib/api";

// Descarga del PDF de un plan (RF-22). El navegador no habla con la API: esta ruta de Next
// agrega el token de la sesión (apiFetch) y devuelve el archivo tal cual. La API comprueba
// los permisos.
// /api/pdf/plan-entrenamiento        → el plan del cliente que entra
// /api/pdf/plan-alimenticio?cliente= → el de un cliente del profesional que entra

const KINDS = new Set(["plan-entrenamiento", "plan-alimenticio"]);
const UUID = /^[0-9a-f-]{36}$/i;

export async function GET(request: NextRequest, { params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  const clientId = request.nextUrl.searchParams.get("cliente");
  if (!KINDS.has(kind) || (clientId !== null && !UUID.test(clientId))) {
    return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  }
  const res = await apiFetch(clientId ? `/professional/clients/${clientId}/pdf/${kind}` : `/client/pdf/${kind}`);
  if (!res.ok) {
    return NextResponse.json(await res.json().catch(() => ({ error: "No se pudo generar el PDF." })), { status: res.status });
  }
  return new NextResponse(await res.arrayBuffer(), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": res.headers.get("content-disposition") ?? `attachment; filename="${kind}.pdf"`,
    },
  });
}

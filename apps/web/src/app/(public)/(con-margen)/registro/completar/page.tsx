import Link from "next/link";
import { redirect } from "next/navigation";
import { SignOutButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { apiFetch } from "@/lib/api";
import { ui } from "@/components/ui";

// RF-04, segunda parte: con la cuenta de Clerk ya creada, la API canjea la invitación
// (crea el Profile CLIENT vinculado a la solicitud y marca el token como usado).
export default async function CompleteRegistrationPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  const res = token
    ? await apiFetch(`/invitations/${encodeURIComponent(token)}/redeem`, {
        method: "POST",
      })
    : null;

  if (!res?.ok) {
    const body = res ? await res.json().catch(() => ({})) : {};
    return (
      <section className="mx-auto max-w-xl">
        <h1 className={ui.h1}>No se pudo completar el registro</h1>
        <p role="alert" className={`${ui.alertDanger} mt-4`}>
          <strong>Error:</strong>{" "}
          {body.error ?? "La invitación no es válida o ya fue usada."}
        </p>
        {/* Sin esto, quien abría la invitación con otra cuenta abierta quedaba sin salida (QA 8/12/2026). */}
        {token && (
          <>
            <p className="mt-4 text-neutral-600">
              Si entraste con otra cuenta, cierra la sesión y vuelve a abrir la invitación para crear tu cuenta con
              el correo de tu solicitud.
            </p>
            <SignOutButton redirectUrl={`/registro?token=${encodeURIComponent(token)}`}>
              <button type="button" className={`${ui.btnSecondary} mt-4`}>
                Cerrar sesión y volver a la invitación
              </button>
            </SignOutButton>
          </>
        )}
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-xl">
      <h1 className={ui.h1}>¡Registro completo!</h1>
      <p role="status" className={`${ui.alertSuccess} mt-4`}>
        Tu cuenta de cliente está lista.
      </p>
      <Link href="/app" className={`${ui.btnPrimary} mt-6`}>
        Ir a mi panel
      </Link>
    </section>
  );
}

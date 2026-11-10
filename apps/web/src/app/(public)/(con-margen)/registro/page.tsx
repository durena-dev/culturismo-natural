import Link from "next/link";
import { redirect } from "next/navigation";
import { SignUp } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { API_URL } from "@/lib/api";
import { ui } from "@/components/ui";

// RF-04: la persona aprobada abre su enlace de invitación y crea su cuenta.
export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const invitation = token ? await getInvitation(token) : null;

  if (!token || !invitation) {
    return (
      <section className="mx-auto max-w-xl">
        <h1 className={ui.h1}>Invitación no válida</h1>
        <p role="alert" className={`${ui.alertDanger} mt-4`}>
          <strong>Error:</strong> la invitación no es válida o ya fue usada.
        </p>
        <p className="mt-4 text-neutral-600">
          Si crees que es un error, escríbenos o{" "}
          <Link href="/aplicar" className="font-semibold text-primary-600 underline">
            envía una nueva solicitud
          </Link>
          .
        </p>
      </section>
    );
  }

  const completeUrl = `/registro/completar?token=${encodeURIComponent(token)}`;

  // Si ya tiene sesión (por ejemplo, volvió al enlace), pasa directo a completar.
  const { userId } = await auth();
  if (userId) {
    redirect(completeUrl);
  }

  return (
    <section className="mx-auto flex max-w-xl flex-col items-center">
      <h1 className={ui.h1}>¡Bienvenido, {invitation.fullName}!</h1>
      <p className="mt-2 mb-6 text-center text-neutral-600">
        Crea tu cuenta con el mismo correo con el que enviaste tu solicitud.
      </p>
      <SignUp
        routing="hash"
        initialValues={{ emailAddress: invitation.email }}
        forceRedirectUrl={completeUrl}
      />
    </section>
  );
}

async function getInvitation(
  token: string,
): Promise<{ fullName: string; email: string } | null> {
  const res = await fetch(`${API_URL}/invitations/${encodeURIComponent(token)}`, {
    cache: "no-store",
  });
  return res.ok ? res.json() : null;
}

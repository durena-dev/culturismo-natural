import Link from "next/link";
import { ui } from "@/components/ui";
import { PublicShell } from "@/components/public-shell";

// RF-04: el registro es solo por invitación. Las cuentas se crean en /registro?token=...
// (El enlace "Regístrate" del formulario de Clerk trae aquí.)
export default function SignUpPage() {
  return (
    <PublicShell>
      <div className="flex flex-1 items-start justify-center bg-neutral-50 px-4 py-12 md:py-20">
      <section className={`${ui.card} max-w-md`}>
        <h1 className={ui.h2}>El registro es solo por invitación</h1>
        <p className="mt-3 text-neutral-600">
          Para crear una cuenta, primero envía tu solicitud. Si te aprobamos, te
          enviaremos un enlace de invitación.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/aplicar" className={ui.btnAccent}>
            Quiero aplicar
          </Link>
          <Link href="/sign-in" className={ui.btnOutline}>
            Ya tengo cuenta
          </Link>
        </div>
      </section>
      </div>
    </PublicShell>
  );
}

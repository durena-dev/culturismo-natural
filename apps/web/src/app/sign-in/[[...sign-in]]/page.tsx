import { SignIn } from "@clerk/nextjs";
import { PublicShell } from "@/components/public-shell";

// RF-05: inicio de sesión con el formulario de Clerk, dentro del encabezado público.
// Los colores y la fuente del formulario se definen en `appearance` de ClerkProvider (app/layout.tsx).
export default function SignInPage() {
  return (
    <PublicShell>
      <div className="flex flex-1 items-start justify-center bg-neutral-50 px-4 py-12 md:py-20">
        {/* El registro es solo por invitación (RF-04): se oculta "¿No tienes cuenta? Regístrate". */}
        <SignIn appearance={{ elements: { footerAction: { display: "none" } } }} />
      </div>
    </PublicShell>
  );
}

import { ui } from "@/components/ui";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { getMe, type Role } from "@/lib/api";

const panelByRole: Record<Role, string> = {
  CLIENT: "/app/client",
  COACH: "/app/coach",
  NUTRITIONIST: "/app/nutritionist",
  ADMIN: "/app/admin",
};

// RF-05: después de iniciar sesión, cada rol va a su panel.
export default async function AppHomePage() {
  const me = await getMe();
  if (me) {
    redirect(panelByRole[me.role]);
  }

  // Tiene sesión en Clerk pero no un Profile activo en la base (la API respondió 403).
  const { userId } = await auth();
  return (
    <section>
      <h1 className={ui.h1}>Acceso denegado</h1>
      <p className="mt-2">
        Tu usuario no tiene un perfil activo en la plataforma. Pide al
        administrador que lo active.
      </p>
      <p className="mt-4 text-sm">
        Id de Clerk: <code>{userId}</code>
      </p>
    </section>
  );
}

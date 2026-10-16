import { ui } from "@/components/ui";
import { getMe, type Role } from "@/lib/api";

// Muestra el contenido solo si quien inició sesión tiene el rol indicado.
// Es una comodidad de la interfaz: la protección real de los datos está en la API (requireRole).
export async function RoleGuard({
  role,
  children,
}: Readonly<{
  role: Role;
  children: React.ReactNode;
}>) {
  const me = await getMe();
  if (me?.role !== role) {
    return (
      <section>
        <h1 className={ui.h1}>Acceso denegado</h1>
        <p className="mt-2 text-neutral-600">No tienes permiso para ver esta sección.</p>
      </section>
    );
  }
  return <>{children}</>;
}

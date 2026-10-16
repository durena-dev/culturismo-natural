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
        <h1 className="text-xl font-semibold">Acceso denegado</h1>
        <p className="mt-2">No tienes permiso para ver esta sección.</p>
      </section>
    );
  }
  return <>{children}</>;
}

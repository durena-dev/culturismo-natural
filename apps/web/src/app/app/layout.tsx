import Link from "next/link";
import { redirect } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { getMe } from "@/lib/api";
import { AppNav } from "@/components/app-nav";

// RF-06 y RNF-01: todo lo que cuelga de /app exige sesión.
// Se revisa en el servidor, antes de mostrar cualquier página privada.
export default async function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }
  // Sin perfil activo no hay menú: la página /app muestra "Acceso denegado".
  const me = await getMe();

  return (
    <div className="min-h-screen">
      <header className="bg-primary-800 text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Link href="/app" className="text-lg font-bold">
            Culturismo Natural
          </Link>
          {/* En móvil el menú baja a su propia fila y se desplaza de lado si no cabe. */}
          <div className="order-last w-full md:order-none md:w-auto md:flex-1">
            {me && <AppNav role={me.role} />}
          </div>
          <div className="ml-auto md:ml-0">
            <UserButton />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}

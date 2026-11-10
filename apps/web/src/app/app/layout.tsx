import Link from "next/link";
import { redirect } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { getMe, type Role } from "@/lib/api";
import { AppNav } from "@/components/app-nav";
import { DumbbellIcon } from "@/components/icons";

const roleLabel: Record<Role, string> = {
  CLIENT: "Cliente",
  COACH: "Coach",
  NUTRITIONIST: "Nutricionista",
  ADMIN: "Administración",
};

function Brand() {
  return (
    <Link href="/app" className="flex items-center gap-2">
      <DumbbellIcon className="size-7 shrink-0 text-accent-500" />
      <span className="font-display text-xl font-extrabold uppercase leading-none">
        Culturismo Natural
      </span>
    </Link>
  );
}

// RF-06 y RNF-01: todo lo que cuelga de /app exige sesión.
// Se revisa en el servidor, antes de mostrar cualquier página privada.
// Diseño del lienzo: menú lateral en computadora; barra superior y barra inferior en el celular.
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
    <div className="min-h-screen bg-neutral-50 md:flex">
      {/* Computadora: menú lateral fijo */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-8 bg-primary-900 p-5 text-white md:flex">
        <Brand />
        {me && <AppNav role={me.role} variant="sidebar" />}
        <div className="mt-auto flex items-center gap-3">
          <UserButton />
          {me && (
            <div className="min-w-0 text-sm">
              <p className="truncate font-semibold">{me.fullName}</p>
              <p className="text-primary-200">{roleLabel[me.role]}</p>
            </div>
          )}
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        {/* Celular: barra superior */}
        <header className="flex items-center justify-between gap-3 bg-primary-900 px-4 py-3 text-white md:hidden">
          <Brand />
          <UserButton />
        </header>
        <main className="mx-auto max-w-6xl px-4 pb-24 pt-6 md:px-8 md:pb-12 md:pt-10">{children}</main>
      </div>

      {/* Celular: barra inferior */}
      {me && <AppNav role={me.role} variant="bottom" />}
    </div>
  );
}

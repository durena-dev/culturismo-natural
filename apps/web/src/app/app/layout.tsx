import Link from "next/link";
import { redirect } from "next/navigation";
import { SignOutButton, UserButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { getMe, type Role } from "@/lib/api";
import { AppNav } from "@/components/app-nav";
import { Logo } from "@/components/logo";
import { LogoutIcon } from "@/components/icons";

const roleLabel: Record<Role, string> = {
  CLIENT: "Cliente",
  COACH: "Coach",
  NUTRITIONIST: "Nutricionista",
  ADMIN: "Administración",
};

function Brand() {
  return (
    <Link href="/app" aria-label="Culturismo Natural, inicio">
      <Logo markClassName="size-8 shrink-0" textClassName="text-xl" />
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
        {/* Cerrar sesión a la vista: el menú del círculo de Clerk no se nota (QA del 8/12/2026). */}
        <SignOutButton redirectUrl="/">
          <button
            type="button"
            className="-mt-4 flex min-h-11 items-center gap-3 rounded-lg px-3 text-left text-primary-100 hover:bg-primary-800 hover:text-white"
          >
            <LogoutIcon className="size-5 shrink-0" />
            Cerrar sesión
          </button>
        </SignOutButton>
      </aside>

      <div className="min-w-0 flex-1">
        {/* Celular: barra superior */}
        <header className="flex items-center justify-between gap-3 bg-primary-900 px-4 py-3 text-white md:hidden">
          <Brand />
          <div className="flex items-center gap-2">
            <SignOutButton redirectUrl="/">
              <button
                type="button"
                className="flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm text-primary-100 hover:bg-primary-800 hover:text-white"
              >
                <LogoutIcon className="size-5 shrink-0" />
                Salir
              </button>
            </SignOutButton>
            <UserButton />
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 pb-24 pt-6 md:px-8 md:pb-12 md:pt-10">{children}</main>
      </div>

      {/* Celular: barra inferior */}
      {me && <AppNav role={me.role} variant="bottom" />}
    </div>
  );
}

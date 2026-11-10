import Link from "next/link";
import { DumbbellIcon, MenuIcon } from "@/components/icons";

// Encabezado y pie de las páginas públicas (diseño del lienzo).
// Lo usan el layout de (public) y las páginas de Clerk (/sign-in y /sign-up), que están fuera de ese grupo.

const links = [
  { href: "/#como-funciona", label: "Cómo funciona" },
  { href: "/servicios", label: "Servicios" },
  { href: "/#plan", label: "Plan" },
  { href: "/#preguntas", label: "Preguntas" },
];

export function PublicShell({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="relative z-20 bg-primary-900 text-white">
        <nav
          aria-label="Principal"
          className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 md:gap-7 md:py-4"
        >
          <Link href="/" className="mr-auto flex items-center gap-2">
            <DumbbellIcon className="size-7 text-accent-500 md:size-8" />
            <span className="font-display text-xl font-extrabold uppercase leading-none min-[400px]:text-2xl md:text-[26px]">
              Culturismo Natural
            </span>
          </Link>

          {/* En computadora: enlaces visibles */}
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="hidden font-medium text-primary-100 hover:text-white md:inline"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/sign-in"
            className="inline-flex min-h-11 items-center rounded-lg border border-primary-400 px-3 font-semibold hover:bg-primary-800 md:px-4"
          >
            <span className="md:hidden">Entrar</span>
            <span className="hidden md:inline">Iniciar sesión</span>
          </Link>

          {/* En celular: menú desplegable con <details>, funciona sin JavaScript */}
          <details className="group relative md:hidden">
            <summary
              aria-label="Abrir menú"
              className="flex size-11 cursor-pointer list-none items-center justify-center rounded-lg hover:bg-primary-800 [&::-webkit-details-marker]:hidden"
            >
              <MenuIcon className="size-6" />
            </summary>
            <ul className="absolute right-0 z-10 mt-2 w-56 rounded-lg bg-primary-800 p-2 shadow-lg">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="flex min-h-11 items-center rounded-lg px-3 text-primary-100 hover:bg-primary-700 hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        </nav>
      </header>

      <main className="flex w-full flex-1 flex-col">{children}</main>

      <footer className="bg-primary-900 text-primary-200">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-4 py-6 text-sm">
          <span>Culturismo Natural · Proyecto del curso, ULACIT</span>
          <Link href="/aplicar" className="text-primary-100 underline hover:text-white">
            Aplicar y aviso de privacidad (Ley N.º 8968)
          </Link>
        </div>
      </footer>
    </div>
  );
}

import Link from "next/link";
import { FacebookIcon, InstagramIcon, MenuIcon, YouTubeIcon } from "@/components/icons";
import { Logo } from "@/components/logo";

// Encabezado y pie de las páginas públicas (diseño del lienzo).
// Lo usan el layout de (public) y las páginas de Clerk (/sign-in y /sign-up), que están fuera de ese grupo.

const links = [
  { href: "/#como-funciona", label: "Cómo funciona" },
  { href: "/servicios", label: "Servicios" },
  { href: "/#plan", label: "Plan" },
  { href: "/#novedades", label: "Novedades" },
  { href: "/#preguntas", label: "Preguntas" },
];

// Redes sociales (P19). ENLACES PROVISIONALES: el servicio todavía no tiene cuentas propias
// (CLAUDE.md, preguntas abiertas). Cuando existan, se cambian aquí.
const socialLinks = [
  { label: "Instagram", href: "https://www.instagram.com/", Icon: InstagramIcon },
  { label: "Facebook", href: "https://www.facebook.com/", Icon: FacebookIcon },
  { label: "YouTube", href: "https://www.youtube.com/", Icon: YouTubeIcon },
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
          <Link href="/" className="mr-auto" aria-label="Culturismo Natural, inicio">
            <Logo markClassName="size-8 shrink-0 md:size-10" />
          </Link>

          {/* En computadora (desde 1280 px): enlaces visibles */}
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="hidden whitespace-nowrap font-medium text-primary-100 hover:text-white xl:inline"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/sign-in"
            className="inline-flex min-h-11 items-center whitespace-nowrap rounded-lg border border-primary-400 px-3 font-semibold hover:bg-primary-800 md:px-4"
          >
            <span className="md:hidden">Entrar</span>
            <span className="hidden md:inline">Iniciar sesión</span>
          </Link>

          {/* En celular: menú desplegable con <details>, funciona sin JavaScript */}
          <details className="group relative xl:hidden">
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
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 text-sm md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-3">
            <Logo className="text-white" markClassName="size-8 shrink-0" textClassName="text-xl" />
            <span>Culturismo Natural · Proyecto del curso, ULACIT</span>
            <Link href="/aplicar" className="text-primary-100 underline hover:text-white">
              Aplicar y aviso de privacidad (Ley N.º 8968)
            </Link>
          </div>
          <nav aria-label="Redes sociales">
            <p className="mb-2 font-semibold text-primary-100">Síguenos</p>
            <ul className="flex flex-wrap gap-2">
              {socialLinks.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-primary-600 px-3 text-primary-100 hover:bg-primary-800 hover:text-white"
                  >
                    <Icon className="size-5" />
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </footer>
    </div>
  );
}

import Link from "next/link";

// Páginas públicas (RF-01, RF-02): no requieren sesión.
// El paréntesis de (public) agrupa las páginas sin agregar nada a la URL.
export default function PublicLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-primary-800 text-white">
        <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3">
          <Link href="/" className="mr-auto text-lg font-bold">
            Culturismo Natural
          </Link>
          <Link href="/servicios" className="hover:text-primary-200">
            Servicios
          </Link>
          <Link href="/aplicar" className="hover:text-primary-200">
            Aplicar
          </Link>
          <Link href="/sign-in" className="hover:text-primary-200">
            Iniciar sesión
          </Link>
        </nav>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        {children}
      </main>
      <footer className="bg-primary-800 px-4 py-4 text-center text-sm text-primary-200">
        Culturismo Natural · Proyecto del curso, ULACIT
      </footer>
    </div>
  );
}
